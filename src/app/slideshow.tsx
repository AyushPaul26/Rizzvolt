import { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  PanResponder,
  Animated,
} from "react-native";
import { router } from "expo-router";
import {
  Check,
  ArrowDown,
  ArrowUp,
  X,
  GripVertical,
} from "lucide-react-native";
import { launchImageLibraryAsync } from "expo-image-picker";
import { usePalette } from "../constants/theme";
import { Page, Card, Button, Toggle, useStyles } from "../components/ui";
import { Choices } from "../components/charging/Choices";
import { Carousel } from "../components/charging/Carousel";
import { DisplayFace } from "../components/charging/Display";
import { photo, collection } from "../features/wallpapers/collection";
import { savePhoto } from "../features/wallpapers/pixabayApi";
import {
  activate,
  itemExists,
  remember,
  removeList,
  saveList,
  useSlides,
} from "../features/wallpapers/slides";
import {
  createPlaylist,
  intervalValid,
  Playlist,
  reorder,
  transitions,
} from "../features/wallpapers/sequence";

const label = (seconds: number) =>
  seconds < 60
    ? seconds + "s"
    : seconds % 60 === 0
      ? seconds / 60 + " min"
      : seconds + "s";
const thumb = (item: string) => photo(item)?.thumb ?? { uri: item };
const rowHeight = 65;
function OrderRow({
  item,
  index,
  count,
  change,
  drag,
}: {
  item: string;
  index: number;
  count: number;
  change: (from: number, to: number | null) => void;
  drag: (active: boolean) => void;
}) {
  const c = usePalette();
  const [offset] = useState(() => new Animated.Value(0));
  const [active, highlight] = useState(false);
  const pan = useMemo(() => {
    function end() {
      drag(false);
      highlight(false);
      offset.setValue(0);
    }
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        drag(true);
        highlight(true);
      },
      onPanResponderMove: (_, g) => offset.setValue(g.dy),
      onPanResponderTerminate: end,
      onPanResponderRelease: (_, g) => {
        end();
        change(index, index + Math.round(g.dy / rowHeight));
      },
    });
  }, [drag, index, change, offset]);
  return (
    <Animated.View
      style={{
        height: rowHeight,
        zIndex: active ? 10 : 0,
        backgroundColor: active ? c.blush : c.panel,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        transform: [{ translateY: offset }],
      }}
    >
      <View {...pan.panHandlers} style={{ padding: 10 }}>
        <GripVertical color={c.muted} />
      </View>
      <Image
        source={thumb(item)}
        resizeMethod="resize"
        style={{ width: 38, height: 49, borderRadius: 10 }}
      />
      <Text style={{ color: c.ink }}>{index + 1}</Text>
      <Pressable
        accessibilityLabel="Move earlier"
        disabled={index === 0}
        style={{ padding: 9, opacity: index === 0 ? 0.3 : 1 }}
        onPress={() => change(index, index - 1)}
      >
        <ArrowUp size={20} color={c.ink} />
      </Pressable>
      <Pressable
        accessibilityLabel="Move later"
        disabled={index === count - 1}
        style={{ padding: 9, opacity: index === count - 1 ? 0.3 : 1 }}
        onPress={() => change(index, index + 1)}
      >
        <ArrowDown size={20} color={c.ink} />
      </Pressable>
      <Pressable
        accessibilityLabel="Remove"
        style={{ padding: 9 }}
        onPress={() => change(index, null)}
      >
        <X color={c.accent} size={20} />
      </Pressable>
    </Animated.View>
  );
}
function Editor({
  initial,
  finish,
}: {
  initial: Playlist;
  finish: () => void;
}) {
  const css = useStyles(),
    c = usePalette(),
    { imports, favorites } = useSlides();
  const [list, set] = useState(initial),
    [seconds, type] = useState(String(initial.seconds)),
    [preview, show] = useState(false),
    [dragging, drag] = useState(false),
    [busy, wait] = useState(false);
  const [category, filter] = useState("All");
  const choices = useMemo(
    () =>
      [...imports, ...collection.map((p) => p.id)].filter(
        (x) =>
          category === "All" ||
          (category === "Saved" ? imports.includes(x) : favorites.includes(x)),
      ),
    [imports, favorites, category],
  );
  const patch = (value: Partial<Playlist>) =>
    set((prev) => ({ ...prev, ...value }));
  function change(from: number, to: number | null) {
    patch({
      items:
        to === null
          ? list.items.filter((_, i) => i !== from)
          : reorder(list.items, from, to),
    });
  }
  function validate() {
    if (!intervalValid(Number(seconds))) {
      Alert.alert("Choose a whole number from 5 to 86400 seconds.");
      return false;
    }
    if (list.items.filter(itemExists).length < 2) {
      Alert.alert("Select at least two available photos.");
      return false;
    }
    return true;
  }
  function save(play: boolean) {
    if (busy || !validate()) return;
    const name = list.name.trim();
    if (!name) {
      Alert.alert("Give your slideshow a name.");
      return;
    }
    saveList(
      {
        ...list,
        name,
        seconds: Number(seconds),
        items: list.items.filter(itemExists),
      },
      play,
    );
    finish();
  }
  async function add() {
    if (busy) return;
    wait(true);
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.9,
      });
      if (!result.canceled) {
        for (const asset of result.assets) {
          const uri = await savePhoto(asset.uri);
          remember(uri);
          set((prev) => ({ ...prev, items: [...prev.items, uri] }));
        }
        filter("Saved");
      }
    } catch {
      Alert.alert(
        "Could not import every image. Check device storage and retry.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Page title="Edit slideshow">
      <Card>
        <TextInput
          style={[css.input, { color: c.ink, backgroundColor: c.bg }]}
          accessibilityLabel="Slideshow name"
          maxLength={48}
          placeholderTextColor={c.muted}
          placeholder="Name this collection"
          value={list.name}
          onChangeText={(name) => patch({ name })}
        />
        <Text style={{ color: c.muted, lineHeight: 20 }}>
          Choose two or more photos. Your selection may appear while locked.
          Imported copies stay in Gallery until you delete them.
        </Text>
        <Button label={busy ? "Importing…" : "Add from phone"} on={add} />
        <Choices
          label={list.items.length + " selected"}
          choices={["All", "Favorites", "Saved"]}
          value={category}
          on={filter}
        />
        <View style={css.row}>
          <Button
            label="Select all"
            on={() =>
              patch({ items: [...new Set([...list.items, ...choices])] })
            }
          />
          <Button label="Clear all" on={() => patch({ items: [] })} />
        </View>
        {!choices.length && (
          <Text style={{ color: c.muted }}>
            No photos here yet. Try All or add a photo.
          </Text>
        )}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {choices.map((item) => {
            const selected = list.items.includes(item);
            return (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={photo(item)?.name ?? "Saved photo"}
                accessibilityState={{ checked: selected }}
                key={item}
                style={{
                  width: "22%",
                  aspectRatio: 0.78,
                  borderRadius: 12,
                  overflow: "hidden",
                  backgroundColor: c.blush,
                }}
                onPress={() =>
                  patch({
                    items: selected
                      ? list.items.filter((i) => i !== item)
                      : [...list.items, item],
                  })
                }
              >
                <Image
                  source={thumb(item)}
                  resizeMethod="resize"
                  style={{
                    width: "100%",
                    height: "100%",
                    opacity: selected ? 0.66 : 1,
                  }}
                />
                {selected && (
                  <View
                    style={{
                      position: "absolute",
                      right: 3,
                      top: 3,
                      padding: 3,
                      borderRadius: 14,
                      backgroundColor: c.ink,
                    }}
                  >
                    <Check size={15} color={c.bg} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </Card>
      {!!list.items.length && (
        <Card>
          <Text style={{ fontWeight: "700", fontSize: 17, color: c.ink }}>
            Photo order
          </Text>
          <Text style={{ color: c.muted }}>
            Drag the handles or use the arrows. Missing photos are skipped.
          </Text>
          <ScrollView
            nestedScrollEnabled
            style={{ maxHeight: rowHeight * 4.5 }}
            scrollEnabled={!dragging}
          >
            {list.items.map((item, i) => (
              <OrderRow
                key={item}
                item={item}
                count={list.items.length}
                index={i}
                change={change}
                drag={drag}
              />
            ))}
          </ScrollView>
        </Card>
      )}
      <Card>
        <Choices
          label="Time per photo"
          choices={[5, 10, 15, 30, 60, 120, 300, 600]}
          format={label}
          value={Number(seconds)}
          on={(x) => type(String(x))}
        />
        <Text style={{ color: c.muted }}>
          Custom interval in seconds · 5 to 86400
        </Text>
        <TextInput
          keyboardType="number-pad"
          accessibilityLabel="Interval in seconds"
          style={[css.input, { color: c.ink, backgroundColor: c.bg }]}
          value={seconds}
          maxLength={5}
          onChangeText={(v) => type(v.replace(/\D/g, ""))}
        />
        <Choices
          label="Transition"
          choices={transitions}
          value={list.effect}
          on={(effect) => patch({ effect })}
        />
        <Toggle
          label="Shuffle photos"
          value={list.shuffle}
          on={(shuffle) => patch({ shuffle })}
        />
        <Toggle
          label="Change on screen wake"
          value={list.onWake}
          on={(onWake) => patch({ onWake })}
        />
        <Choices
          label="Start each charging session"
          choices={["First photo", "Resume", "Random"]}
          value={
            list.randomStart ? "Random" : list.resume ? "Resume" : "First photo"
          }
          on={(x) =>
            patch({ randomStart: x === "Random", resume: x === "Resume" })
          }
        />
      </Card>
      <Button
        label="Preview slideshow"
        on={() => {
          if (validate()) show(true);
        }}
      />
      <Button primary label="Save & use" on={() => save(true)} />
      <Button label="Save collection" on={() => save(false)} />
      <Button
        label="Cancel edits"
        on={() => {
          if (!busy) finish();
        }}
      />
      <Modal
        visible={preview}
        onRequestClose={() => show(false)}
        animationType="fade"
      >
        {preview && (
          <View
            style={{ flex: 1, backgroundColor: "black", paddingBottom: 52 }}
          >
            <Carousel list={{ ...list, seconds: Number(seconds) }} preview />
            <DisplayFace id="w0" date={new Date()} />
            <Button label="Back to editor" on={() => show(false)} />
          </View>
        )}
      </Modal>
    </Page>
  );
}
export default function Slideshow() {
  const { lists, activeId } = useSlides(),
    c = usePalette();
  const [editing, open] = useState<Playlist>();
  if (editing)
    return <Editor initial={editing} finish={() => open(undefined)} />;
  return (
    <Page title="Slideshows">
      <Text style={{ color: c.muted, lineHeight: 21 }}>
        Rotate favorite photos while charging. Playback pauses during sleep and
        never keeps the screen awake.
      </Text>
      <Button
        label="Create a slideshow"
        primary
        on={() =>
          open({
            ...createPlaylist(String(Date.now())),
            name: "My collection " + (lists.length + 1),
          })
        }
      />
      {lists.map((list) => (
        <Card key={list.id}>
          <Text style={{ color: c.ink, fontSize: 19, fontWeight: "700" }}>
            {activeId === list.id ? "✓ " : ""}
            {list.name}
          </Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {list.items.slice(0, 4).map((item) => (
              <Image
                key={item}
                source={thumb(item)}
                resizeMethod="resize"
                style={{ width: "22%", aspectRatio: 0.75, borderRadius: 12 }}
              />
            ))}
          </View>
          <Text style={{ color: c.muted }}>
            {list.items.length} photos · {label(list.seconds)} · {list.effect}
          </Text>
          <Button
            primary
            label={
              activeId === list.id
                ? "Return to single wallpaper"
                : "Use slideshow"
            }
            on={() => activate(activeId === list.id ? undefined : list)}
          />
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            <Button label="Edit" on={() => open(list)} />
            <Button
              label="Duplicate"
              on={() =>
                saveList(
                  {
                    ...list,
                    id: String(Date.now()),
                    name: list.name.slice(0, 41) + " copy",
                  },
                  false,
                )
              }
            />
            <Button
              label="Delete"
              on={() =>
                Alert.alert("Delete slideshow?", list.name, [
                  { text: "Cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => removeList(list.id),
                  },
                ])
              }
            />
          </View>
        </Card>
      ))}
      <Button
        label="Done"
        on={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      />
    </Page>
  );
}
