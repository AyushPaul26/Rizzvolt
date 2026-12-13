import { ServiceError } from "../../features/online/request";
import { useOnline } from "../../features/online/store";
import {
  useSlides,
  activate,
  bookmark,
  removeImport,
  remember,
} from "../../features/wallpapers/slides";
import { useState } from "react";
import {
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
import { Check, X, ImagePlus, Heart } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { launchImageLibraryAsync } from "expo-image-picker";
import { themes } from "../../features/wallpapers/wallpaperPresets";
import { collection, photo } from "../../features/wallpapers/collection";
import { photos, savePhoto } from "../../features/wallpapers/pixabayApi";
import { useAppStore, update } from "../../store/useAppStore";
import { Page, Button, Card, useStyles } from "../../components/ui";
import { Gauge, Art } from "../../components/charging/Gauge";
import { Background, DisplayFace } from "../../components/charging/Display";
import { usePalette } from "../../constants/theme";
import { live } from "../../features/battery/headlessTask";

type Preview = { id: string; uri?: string };
export default function Gallery() {
  const { ink, accent, blush, butter, bg, panel } = usePalette(),
    css = useStyles();
  const { imports, favorites, activeName } = useSlides();
  const online = useOnline((s) => s.images);
  const [tab, set] = useState("All"),
    [query, type] = useState("aurora"),
    [hits, results] = useState<Awaited<ReturnType<typeof photos>>>([]);
  const [selected, setSelected] = useState<Preview>(),
    [busy, wait] = useState(false);
  const s = useAppStore(),
    level = live((v) => v.sample?.level);
  const { pick } = useLocalSearchParams<{ pick?: string }>();
  const preview: Preview | undefined =
    pick && photo(pick) ? { id: pick } : selected;
  function show(item?: Preview) {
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
  const categories = [
    "All",
    "Favorites",
    "Saved",
    "Flowers",
    "Anime",
    "Cars",
    "Scenery",
    "Animated",
    "Openverse",
  ];
  const list =
    tab === "All"
      ? [
          0,
          20,
          4,
          24,
          11,
          22,
          ...collection
            .map((_, i) => i)
            .filter((i) => ![0, 20, 4, 24, 11, 22].includes(i)),
        ].map((i) => collection[i])
      : collection.filter((p) =>
          tab === "Favorites" ? favorites.includes(p.id) : p.category === tab,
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
      <View style={css.row}>
        <View style={{ flex: 1 }}>
          <Button
            primary
            label="Slideshows"
            on={() => router.push("/slideshow")}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Display style" on={() => router.push("/display")} />
        </View>
      </View>
      {!!activeName && (
        <Text style={css.sub}>
          Playing {activeName}. Applying a single wallpaper stops the slideshow.
        </Text>
      )}
      <Pressable
        style={[
          css.row,
          { backgroundColor: blush, borderRadius: 20, padding: 15 },
        ]}
        onPress={() =>
          run(async () => {
            const r = await launchImageLibraryAsync({ mediaTypes: ["images"] });
            if (!r.canceled) show({ id: "w0", uri: r.assets[0].uri });
          })
        }
      >
        <ImagePlus color={accent} size={22} />
        <Text style={[css.title, { flex: 1 }]}>Choose your own photo</Text>
        <Text style={{ color: accent, fontSize: 20 }}>›</Text>
      </Pressable>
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
          <Text style={css.sub}>
            {list.length} offline wallpapers · Tap to preview
          </Text>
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
                    width: "48.3%",
                    aspectRatio: 0.68,
                    overflow: "hidden",
                    borderRadius: 21,
                    backgroundColor: ink,
                  }}
                >
                  <Image
                    source={p.thumb}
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
                        style={{
                          color: "white",
                          backgroundColor: "#28142899",
                          borderRadius: 15,
                          paddingHorizontal: 9,
                          paddingVertical: 4,
                          fontWeight: "700",
                          fontSize: 12,
                        }}
                      >
                        {level ?? "–"}%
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
                        fontSize: 16,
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
      {tab === "Openverse" && !online && (
        <Card>
          <Text style={css.title}>Explore CC0 photos</Text>
          <Text style={css.sub}>
            Online photo search is optional. Enable it under Online services.
          </Text>
          <Button label="Online services" on={() => router.push("/online")} />
        </Card>
      )}
      {tab === "Openverse" && online && (
        <Card>
          <Text style={css.title}>Photos from Openverse</Text>
          <TextInput
            style={css.input}
            value={query}
            onChangeText={type}
            maxLength={80}
          />
          <Button
            label={busy ? "Loading…" : "Search"}
            on={() =>
              run(async () => {
                const list = await photos(query);
                results(list);
                if (!list.length) Alert.alert("No photos found");
              })
            }
          />
          {hits.map((h) => (
            <View key={h.id} style={{ gap: 6 }}>
              <Image
                source={{ uri: h.webformatURL }}
                style={{ height: 232, borderRadius: 16 }}
              />
              <Button
                label={"Source · " + h.user}
                on={() =>
                  Linking.openURL(h.pageURL).catch(() =>
                    Alert.alert("Cannot open link"),
                  )
                }
              />
              <Button
                label="Preview"
                on={() => show({ id: "w0", uri: h.largeImageURL })}
              />
            </View>
          ))}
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
          <View style={{ flex: 1, paddingBottom: 52, backgroundColor: ink }}>
            <Background id={preview.id} uri={preview.uri} />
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
            <DisplayFace id={preview.id} uri={preview.uri} date={new Date()} />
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
