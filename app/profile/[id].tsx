import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Avatar } from "@/components/profile/Avatar";
import { ME_ID } from "@/lib/profile";
import { useStore } from "@/lib/store";
import { steps } from "@/lib/format";
import { c, r, s, t } from "@/lib/theme";

const BANNER_HEIGHT = 148;
const AVATAR_SIZE = 96;
const AVATAR_OVERLAP = AVATAR_SIZE / 2;

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profiles = useStore((st) => st.profiles);
  const todaySteps = useStore((st) => st.todaySteps);
  const updateProfile = useStore((st) => st.updateProfile);
  const profile = id ? profiles[id] : undefined;
  const isYou = id === ME_ID;

  const [bio, setBio] = useState(profile?.bio ?? "");
  const [name, setName] = useState(profile?.name ?? "");

  if (!profile) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>Profile not found</Text>
      </View>
    );
  }

  async function pickImage(kind: "avatar" | "banner") {
    if (!profile) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: kind === "avatar" ? [1, 1] : [3, 1],
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;
    void Haptics.selectionAsync();
    updateProfile(profile.id, {
      [kind === "avatar" ? "avatarUri" : "bannerUri"]: result.assets[0].uri,
    });
  }

  function saveEdits() {
    if (!profile) return;
    updateProfile(profile.id, {
      name: name.trim() || profile.name,
      bio: bio.trim(),
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top + 8 }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={22} color={c.secondary} />
      </Pressable>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.banner}
            onPress={isYou ? () => void pickImage("banner") : undefined}
            disabled={!isYou}
          >
            {profile.bannerUri ? (
              <Image
                source={{ uri: profile.bannerUri }}
                style={styles.bannerImg}
              />
            ) : (
              <View style={styles.bannerPlaceholder} />
            )}
            {isYou ? (
              <View style={styles.bannerEdit}>
                <Ionicons name="image-outline" size={16} color={c.text} />
              </View>
            ) : null}
          </Pressable>

          <View style={styles.avatarSlot}>
            <Pressable
              style={styles.avatarWrap}
              onPress={isYou ? () => void pickImage("avatar") : undefined}
              disabled={!isYou}
            >
              <Avatar
                name={profile.name}
                color={profile.color}
                uri={profile.avatarUri}
                size={AVATAR_SIZE}
              />
              {isYou ? (
                <View style={styles.avatarEdit}>
                  <Ionicons name="camera" size={14} color={c.bg} />
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>

        {isYou ? (
          <TextInput
            style={styles.nameInput}
            value={name}
            onChangeText={setName}
            placeholder="Display name"
            placeholderTextColor={c.muted}
          />
        ) : (
          <Text style={styles.name}>{profile.name}</Text>
        )}

        {isYou ? (
          <>
            <View style={styles.stepsStat}>
              <Text style={styles.stepsValue}>{steps(todaySteps)}</Text>
              <Text style={styles.stepsLabel}>steps today</Text>
            </View>
            {Platform.OS === "ios" ? (
              <View style={styles.widgetCard}>
                <Ionicons name="apps-outline" size={18} color={c.success} />
                <View style={styles.widgetCopy}>
                  <Text style={styles.widgetTitle}>iPhone home screen widget</Text>
                  <Text style={styles.widgetBody}>
                    Long-press your home screen → Add Widget → Staked Steps.
                    Tracks your steps and top rivals, synced from your active
                    challenge.
                  </Text>
                </View>
              </View>
            ) : null}
          </>
        ) : null}

        {isYou ? (
          <>
            <Text style={styles.fieldLabel}>Bio</Text>
            <TextInput
              style={styles.bioInput}
              value={bio}
              onChangeText={setBio}
              placeholder="Short description"
              placeholderTextColor={c.muted}
              multiline
              maxLength={120}
            />
            <Pressable style={styles.saveBtn} onPress={saveEdits}>
              <Text style={styles.saveBtnText}>Save profile</Text>
            </Pressable>
          </>
        ) : profile.bio ? (
          <Text style={styles.bio}>{profile.bio}</Text>
        ) : (
          <Text style={styles.bioEmpty}>No bio yet</Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: c.bg,
    paddingHorizontal: s.lg,
  },
  missing: {
    flex: 1,
    backgroundColor: c.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  missingText: {
    color: c.text,
  },
  back: {
    marginBottom: s.md,
  },
  header: {
    position: "relative",
    marginBottom: AVATAR_OVERLAP + s.sm,
  },
  banner: {
    height: BANNER_HEIGHT,
    borderRadius: r.lg,
    overflow: "hidden",
    backgroundColor: c.surface,
  },
  bannerImg: {
    width: "100%",
    height: "100%",
  },
  bannerPlaceholder: {
    flex: 1,
    backgroundColor: c.surfaceElevated,
  },
  bannerEdit: {
    position: "absolute",
    right: 10,
    top: 10,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 100,
    padding: 8,
  },
  avatarSlot: {
    position: "absolute",
    left: 0,
    right: 0,
    top: BANNER_HEIGHT - AVATAR_OVERLAP,
    alignItems: "center",
    zIndex: 2,
  },
  avatarWrap: {
    borderRadius: AVATAR_SIZE / 2 + 4,
    borderWidth: 4,
    borderColor: c.bg,
    backgroundColor: c.bg,
  },
  avatarEdit: {
    position: "absolute",
    right: 2,
    bottom: 2,
    backgroundColor: c.text,
    borderRadius: 100,
    padding: 6,
    borderWidth: 2,
    borderColor: c.bg,
  },
  name: {
    ...t.hero,
    color: c.text,
    textAlign: "center",
    marginBottom: s.md,
  },
  nameInput: {
    ...t.hero,
    color: c.text,
    textAlign: "center",
    paddingVertical: 4,
    marginBottom: s.md,
  },
  stepsStat: {
    alignItems: "center",
    marginBottom: s.lg,
    gap: 2,
  },
  stepsValue: {
    ...t.display,
    color: c.text,
    fontVariant: ["tabular-nums"],
  },
  stepsLabel: {
    ...t.caption,
    color: c.tertiary,
  },
  widgetCard: {
    flexDirection: "row",
    gap: s.sm,
    alignItems: "flex-start",
    backgroundColor: c.surface,
    borderRadius: r.lg,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    padding: s.md,
    marginBottom: s.lg,
  },
  widgetCopy: {
    flex: 1,
    gap: 4,
  },
  widgetTitle: {
    ...t.caption,
    color: c.text,
    fontWeight: "600",
  },
  widgetBody: {
    ...t.small,
    color: c.tertiary,
    lineHeight: 19,
  },
  fieldLabel: {
    ...t.label,
    color: c.tertiary,
    marginBottom: s.sm,
  },
  bioInput: {
    ...t.body,
    color: c.text,
    backgroundColor: c.surfaceElevated,
    borderRadius: r.md,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    padding: s.md,
    minHeight: 88,
    textAlignVertical: "top",
  },
  bio: {
    ...t.body,
    color: c.secondary,
    textAlign: "center",
    lineHeight: 24,
  },
  bioEmpty: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
  },
  saveBtn: {
    marginTop: s.lg,
    backgroundColor: c.success,
    borderRadius: r.lg,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnText: {
    ...t.caption,
    color: c.bg,
    fontWeight: "700",
  },
});