import { LayoutRail, useClock } from "../../components/charging/SceneStyles";
import { ServiceError } from "../../features/online/request";
import { useOnline } from "../../features/online/store";
import {
  useSlides,
  editDisplay,
  activate,
  bookmark,
  removeImport,
  remember,
} from "../../features/wallpapers/slides";
import { useRef, useState } from "react";
import {
  useWindowDimensions,
  ScrollView,
  View,
  Text,
  TextInput,
  Image,
  Alert,
  Modal,
  Linking,
  Pressable,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import {
  Check,
  X,
  ImagePlus,
  Heart,
  LayoutGrid,
  GalleryHorizontal,
  Columns3,
  Search,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { launchImageLibraryAsync } from "expo-image-picker";
import { themes } from "../../features/wallpapers/wallpaperPresets";
import { collection, photo } from "../../features/wallpapers/collection";
import {
  photos,
  savePhoto,
  suggestions,
} from "../../features/wallpapers/pixabayApi";
import { useAppStore, update } from "../../store/useAppStore";
import { Page, Button, Card, useStyles } from "../../components/ui";
import { Gauge, Art } from "../../components/charging/Gauge";
import { Background, DisplayFace } from "../../components/charging/Display";
import { usePalette } from "../../constants/theme";

type Preview = { id: string; uri?: string };
export default function Gallery() {
  const { width, height } = useWindowDimensions();
  const { ink, accent, blush, butter, bg, panel } = usePalette(),
    css = useStyles();
  const [grid, changeGrid] = useState(2);

  const [layout, pickLayout] = useState<string>();
  const { imports, favorites, activeName, frames, display } = useSlides();
  const online = useOnline((s) => s.images);
  const [searched, setSearched] = useState(false);
  const [tab, set] = useState("All"),
    [query, type] = useState("aurora"),
    [hits, results] = useState<Awaited<ReturnType<typeof photos>>>([]);
  const [selected, setSelected] = useState<Preview>(),
    [busy, wait] = useState(false);
  const s = useAppStore();
  const { pick } = useLocalSearchParams<{ pick?: string }>();
  const preview: Preview | undefined =
    pick && photo(pick) ? { id: pick } : selected;
  const date = useClock(!!preview);
  const [draft, setDraft] =
    useState<import("../../features/wallpapers/slides").Frame>();
  const frame = draft ??
    frames[preview?.uri ?? preview?.id ?? ""] ?? { scale: 1, x: 0, y: 0 };
  const start = useRef({ px: 0, py: 0, distance: 0, frame });
  function show(item?: Preview) {
    setDraft(undefined);
    pickLayout(undefined);
    if (pick) router.setParams({ pick: undefined });
    setSelected(item);
  }
  async function run(job: () => Promise<void>) {
    if (busy) return;
    wait(true);
    try {
      await job();
    } catch (error) {
      Alert.alert(
        "Could not load image",
        error instanceof ServiceError
          ? error.message
          : "Check your connection or storage and try again.",
      );
    } finally {
      wait(false);
    }
  }
  function search(q: string) {
    if (!q.trim() || busy) return;
    type(q);
    results([]);
    setSearched(false);
    return run(async () => {
      const found = await photos(q);
      results(found);
      setSearched(true);
    });
  }
  const categories = [
    "All",
    "4K",
    "Search",
    "Favorites",
    "Saved",
    "Flowers",
    "Anime",
    "Cars",
    "Scenery",
    "Animated",
  ];
  const list =
    tab === "All"
      ? collection
      : collection.filter((p) =>
          tab === "Favorites"
            ? favorites.includes(p.id)
            : p.category === (tab === "4K" ? "Depth" : tab),
        );
  const personal = imports.filter(
    (i) => tab === "Saved" || (tab === "Favorites" && favorites.includes(i)),
  );
  const existing = preview?.uri && imports.includes(preview.uri);
  async function store() {
    if (!preview?.uri) return null;
    if (existing) return preview.uri;
    const uri = await savePhoto(preview.uri);
    remember(uri);
    return uri;
  }
  return (
    <Page title="Wallpapers">
      {tab === "All" && (
        <>
          <View style={css.row}>
            <Text style={[css.title, { flex: 1 }]}>Clock styles</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search online wallpapers"
              style={{ padding: 10, backgroundColor: panel, borderRadius: 24 }}
              onPress={() => set("Search")}
            >
              <Search color={ink} size={21} />
            </Pressable>
          </View>
          <LayoutRail
            value={display.layout}
            on={(layout) => editDisplay({ layout })}
          />
        </>
      )}
      {tab !== "Search" && (
        <>
          <View style={css.row}>
            <View style={{ flex: 1 }}>
              <Button
                primary
                label="Slideshows"
                on={() => router.push("/slideshow")}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Name & style" on={() => router.push("/display")} />
            </View>
          </View>
          {!!activeName && (
            <Text style={css.sub}>
              Playing {activeName}. Applying a single wallpaper stops the
              slideshow.
            </Text>
          )}
          <Pressable
            style={[
              css.row,
              { backgroundColor: blush, borderRadius: 20, padding: 15 },
            ]}
            onPress={() =>
              run(async () => {
                const r = await launchImageLibraryAsync({
                  mediaTypes: ["images"],
                });
                if (!r.canceled) show({ id: "w0", uri: r.assets[0].uri });
              })
            }
          >
            <ImagePlus color={accent} size={22} />
            <Text style={[css.title, { flex: 1 }]}>Choose your own photo</Text>
            <Text style={{ color: accent, fontSize: 20 }}>›</Text>
          </Pressable>
        </>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {categories.map((label) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === label }}
            onPress={() => set(label)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 13,
              borderRadius: 24,
              backgroundColor: tab === label ? ink : panel,
            }}
          >
            <Text
              style={{ color: tab === label ? bg : ink, fontWeight: "600" }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {(tab === "Saved" || tab === "Favorites") &&
        !personal.length &&
        !list.length && (
          <Text style={css.sub}>
            {tab === "Saved"
              ? "Save photos from your device or Openverse to include them in slideshows."
              : "Open a photo and tap the heart to save a favorite."}
          </Text>
        )}
      {!!personal.length && (
        <>
          <Text style={css.sub}>On this phone · Tap to preview</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {personal.map((uri) => (
              <Pressable
                accessibilityLabel="Preview saved photo"
                key={uri}
                style={{
                  width: "31%",
                  aspectRatio: 0.72,
                  backgroundColor: blush,
                  borderRadius: 16,
                  overflow: "hidden",
                }}
                onPress={() => show({ id: "w0", uri })}
              >
                <Image
                  source={{ uri }}
                  resizeMethod="resize"
                  style={{ width: "100%", height: "100%" }}
                />
                {favorites.includes(uri) && (
                  <Heart
                    fill={blush}
                    color={accent}
                    size={18}
                    style={{ position: "absolute", top: 8, right: 8 }}
                  />
                )}
              </Pressable>
            ))}
          </View>
        </>
      )}
      {list.length > 0 && (
        <>
          <View style={css.row}>
            <Text style={[css.title, { flex: 1 }]}>{list.length} scenes</Text>
            {[GalleryHorizontal, LayoutGrid, Columns3].map((Icon, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={
                  ["Large cards", "Two columns", "Three columns"][i]
                }
                accessibilityState={{ selected: grid === i + 1 }}
                onPress={() => changeGrid(i + 1)}
                style={{
                  padding: 11,
                  backgroundColor: grid === i + 1 ? ink : panel,
                  borderRadius: 22,
                }}
              >
                <Icon size={18} color={grid === i + 1 ? bg : ink} />
              </Pressable>
            ))}
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 14,
            }}
          >
            {list.map((p) => {
              const active =
                !activeName &&
                s.activeThemeId === p.id &&
                !s.customWallpaperUri;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={p.name}
                  accessibilityState={{ selected: active }}
                  key={p.id}
                  onPress={() => show({ id: p.id })}
                  style={{
                    width: grid === 1 ? "100%" : grid === 2 ? "48.3%" : "31.4%",
                    aspectRatio: grid === 1 ? 0.86 : 0.59,
                    overflow: "hidden",
                    borderRadius: 21,
                    backgroundColor: ink,
                  }}
                >
                  <Image
                    source={p.thumb}
                    resizeMethod="resize"
                    style={{ height: "100%", width: "100%" }}
                  />
                  <LinearGradient
                    colors={["#1b0c2440", "transparent", "#210F23CA"]}
                    locations={[0, 0.57, 1]}
                    style={[
                      StyleSheet.absoluteFill,
                      { padding: 12, justifyContent: "space-between" },
                    ]}
                  >
                    <View style={css.row}>
                      <Text
                        numberOfLines={1}
                        style={{
                          maxWidth: "90%",
                          color: "white",
                          backgroundColor: "#28142899",
                          borderRadius: 15,
                          paddingHorizontal: 9,
                          paddingVertical: 4,
                          fontWeight: "700",
                          fontSize: 12,
                        }}
                      >
                        {grid === 3
                          ? "3D"
                          : p.category === "Depth"
                            ? "4K  /  3D"
                            : "3D  /  " + p.category}
                      </Text>
                      {favorites.includes(p.id) && (
                        <Heart fill="#FFBDD6" color="white" size={18} />
                      )}
                      {active && (
                        <View
                          style={{
                            borderRadius: 20,
                            padding: 5,
                            backgroundColor: butter,
                          }}
                        >
                          <Check size={15} color="#311525" />
                        </View>
                      )}
                    </View>
                    <Text
                      style={{
                        color: "white",
                        fontSize: grid === 3 ? 12 : 16,
                        fontWeight: "700",
                      }}
                    >
                      {p.name}
                    </Text>
                  </LinearGradient>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
      {tab === "Animated" &&
        !preview &&
        themes.map((theme) => (
          <Card key={theme.id}>
            <Art theme={theme} />
            <View style={css.row}>
              <Gauge theme={theme} size={115} />
              <View style={{ flex: 1, gap: 10 }}>
                <Text style={[css.title, { color: "white" }]}>
                  {theme.name}
                </Text>
                <Button label="Preview" on={() => show({ id: theme.id })} />
              </View>
            </View>
          </Card>
        ))}
      {tab === "Search" && !online && (
        <Card>
          <Text style={css.title}>Explore CC0 wallpapers</Text>
          <Text style={css.sub}>
            Online photo search is optional. Enable it under Online services.
          </Text>
          <Button label="Online services" on={() => router.push("/online")} />
        </Card>
      )}
      {tab === "Search" && online && (
        <Card>
          <Text style={css.title}>Discover wallpapers</Text>
          <Text style={css.sub}>
            CC0 images from Wikimedia Commons. Character searches may show
            cosplay. Check the source for other rights before sharing.
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {suggestions.map((q) => (
              <Pressable
                key={q}
                disabled={busy}
                accessibilityRole="button"
                onPress={() => search(q)}
                style={{
                  backgroundColor: query === q ? ink : bg,
                  borderRadius: 22,
                  paddingHorizontal: 12,
                  paddingVertical: 11,
                }}
              >
                <Text
                  style={{ color: query === q ? bg : ink, fontWeight: "600" }}
                >
                  {q}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={css.input}
            placeholder="Search wallpapers"
            placeholderTextColor={ink}
            value={query}
            onChangeText={(q) => {
              setSearched(false);
              type(q);
              results([]);
            }}
            returnKeyType="search"
            onSubmitEditing={() => search(query)}
            editable={!busy}
            maxLength={80}
          />
          <Button
            label={busy ? "Loading…" : "Search"}
            on={() => search(query)}
          />
          {searched && !hits.length && (
            <Text style={css.sub}>
              No matching portrait wallpapers. Try mountains, ocean or stars.
            </Text>
          )}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 14,
            }}
          >
            {hits.map((h) => (
              <View key={h.id} style={{ width: "48%", gap: 3 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={"Preview wallpaper by " + h.user}
                  onPress={() => show({ id: "w0", uri: h.largeImageURL })}
                >
                  <RemoteThumb thumb={h.webformatURL} full={h.largeImageURL} />
                  <LinearGradient
                    colors={["transparent", "#120B22DA"]}
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: 10,
                      borderBottomLeftRadius: 18,
                      borderBottomRightRadius: 18,
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 12,
                        fontWeight: "700",
                      }}
                    >
                      {h.width} x {h.height}
                    </Text>
                  </LinearGradient>
                </Pressable>
                <Pressable
                  accessibilityRole="link"
                  onPress={() =>
                    Linking.openURL(h.pageURL).catch(() =>
                      Alert.alert("Cannot open link"),
                    )
                  }
                  style={{ paddingVertical: 10 }}
                >
                  <Text
                    numberOfLines={1}
                    style={{ color: ink, fontSize: 13, fontWeight: "600" }}
                  >
                    CC0 / {h.user}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        </Card>
      )}
      <Modal
        visible={!!preview}
        onRequestClose={() => {
          if (!busy) show(undefined);
        }}
        animationType="slide"
      >
        {preview && (
          <View
            style={{
              flex: 1,
              paddingBottom: height < 730 ? 10 : 30,
              backgroundColor: ink,
            }}
          >
            <Background id={preview.id} uri={preview.uri} frame={frame} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close preview"
              style={{
                position: "absolute",
                right: 14,
                top: 34,
                zIndex: 1,
                borderRadius: 24,
                padding: 11,
                backgroundColor: "#25192999",
              }}
              onPress={() => {
                if (!busy) show(undefined);
              }}
            >
              <X color="white" size={22} />
            </Pressable>
            {(existing || (!preview.uri && photo(preview.id))) && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Favorite"
                accessibilityState={{
                  selected: favorites.includes(preview.uri ?? preview.id),
                }}
                onPress={() => bookmark(preview.uri ?? preview.id)}
                style={{
                  position: "absolute",
                  left: 14,
                  top: 34,
                  zIndex: 1,
                  padding: 11,
                  borderRadius: 24,
                  backgroundColor: "#25192999",
                }}
              >
                <Heart
                  color="white"
                  fill={
                    favorites.includes(preview.uri ?? preview.id)
                      ? "#FF8EA9"
                      : "transparent"
                  }
                  size={22}
                />
              </Pressable>
            )}
            <View
              style={{ flex: 1 }}
              onStartShouldSetResponder={() => !busy}
              onResponderGrant={({ nativeEvent: e }) => {
                start.current = {
                  px: e.pageX,
                  py: e.pageY,
                  distance: 0,
                  frame,
                };
              }}
              onResponderMove={({ nativeEvent: e }) => {
                const a = start.current;
                const [one, two] = e.touches;
                let scale = a.frame.scale;
                if (two) {
                  const distance = Math.hypot(
                    one.pageX - two.pageX,
                    one.pageY - two.pageY,
                  );
                  if (!a.distance) a.distance = distance;
                  if (!a.distance) return;
                  scale = Math.max(
                    1,
                    Math.min(3, (a.frame.scale * distance) / a.distance),
                  );
                } else if (a.distance || scale === 1) return;
                const limit = (scale - 1) / 2;
                const bound = (v: number) =>
                  Math.min(limit, Math.max(-limit, v));
                setDraft({
                  scale,
                  x: bound(a.frame.x + (two ? 0 : (e.pageX - a.px) / width)),
                  y: bound(a.frame.y + (two ? 0 : (e.pageY - a.py) / height)),
                });
              }}
              onResponderRelease={({ nativeEvent: e }) => {
                const a = start.current,
                  dx = e.pageX - a.px;
                if (
                  a.distance ||
                  a.frame.scale > 1 ||
                  preview.uri ||
                  Math.abs(dx) < 55 ||
                  Math.abs(dx) < Math.abs(e.pageY - a.py)
                )
                  return;
                const index = list.findIndex((p) => p.id === preview.id);
                if (index >= 0)
                  show({
                    id: list[
                      (index + list.length + (dx < 0 ? 1 : -1)) % list.length
                    ].id,
                  });
              }}
            >
              <DisplayFace
                id={preview.id}
                uri={preview.uri}
                date={date}
                preview
                layout={layout}
              />
            </View>
            <LayoutRail
              compact
              value={layout ?? display.layout}
              on={pickLayout}
            />
            {(preview.uri || photo(preview.id)) && (
              <Pressable onPress={() => setDraft({ scale: 1, x: 0, y: 0 })}>
                <Text
                  style={{
                    textAlign: "center",
                    color: "white",
                    textShadowColor: "black",
                    textShadowRadius: 6,
                    padding: 9,
                  }}
                >
                  {frame.scale > 1
                    ? "Drag to position   /   Tap to reset"
                    : !preview.uri && list.length > 1
                      ? "Swipe to browse   /   Pinch to zoom"
                      : "Pinch to zoom"}
                </Text>
              </Pressable>
            )}
            <View style={{ marginHorizontal: 24, gap: 8 }}>
              {preview.uri && !existing && (
                <Button
                  label="Save for slideshows"
                  on={() =>
                    run(async () => {
                      await store();
                      show(undefined);
                      set("Saved");
                    })
                  }
                />
              )}
              {existing && preview.uri && (
                <Button
                  label="Delete saved copy"
                  on={() =>
                    Alert.alert(
                      "Delete saved photo?",
                      "This removes the copy in Rizzvolt and keeps your original.",
                      [
                        { text: "Cancel" },
                        {
                          text: "Delete",
                          style: "destructive",
                          onPress: () => {
                            try {
                              removeImport(preview.uri!);
                              show(undefined);
                            } catch {
                              Alert.alert(
                                "Remove the photo from your slideshows before deleting it.",
                              );
                            }
                          },
                        },
                      ],
                    )
                  }
                />
              )}
              <Button
                primary
                label={busy ? "Saving…" : "Use this wallpaper"}
                on={() =>
                  run(async () => {
                    const customWallpaperUri = await store();
                    if (draft)
                      useSlides.setState((s) => ({
                        frames: {
                          ...s.frames,
                          [customWallpaperUri ?? preview.id]: draft,
                        },
                      }));
                    if (layout) editDisplay({ layout });
                    activate();
                    update({ customWallpaperUri, activeThemeId: preview.id });
                    show(undefined);
                    router.navigate("/");
                  })
                }
              />
            </View>
          </View>
        )}
      </Modal>
    </Page>
  );
}

function RemoteThumb({ thumb, full }: { thumb: string; full: string }) {
  const [failed, set] = useState(false);
  return (
    <Image
      resizeMethod="resize"
      onError={() => set(true)}
      source={{ uri: failed ? full : thumb }}
      style={{ width: "100%", aspectRatio: 0.66, borderRadius: 18 }}
    />
  );
}
