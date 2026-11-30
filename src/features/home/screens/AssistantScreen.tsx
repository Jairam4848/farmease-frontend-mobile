import { useRef, useState } from "react";
import {
  type ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { inputStyles } from "@/components/ui/input-styles";
import {
  FarmPressable,
  FarmReveal,
  useFarmReducedMotion,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";

import { getGuideReply, guidePrompts } from "../assistant-content";
import {
  DestinationLink,
  HomeDestination,
  homeDetailStyles as common,
} from "../components/HomeDestination";

type Turn = { question: string; reply: ReturnType<typeof getGuideReply> };

export default function AssistantScreen() {
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const scrollRef = useRef<ScrollView>(null);
  const scrollOnNextLayout = useRef(false);
  const reduced = useFarmReducedMotion();

  function submit(question: string) {
    const clean = question.trim();
    if (!clean) return;

    scrollOnNextLayout.current = true;
    setTurns((previous) => [
      ...previous,
      { question: clean, reply: getGuideReply(clean) },
    ]);
    setDraft("");
  }

  return (
    <HomeDestination
      scrollRef={scrollRef}
      onContentSizeChange={() => {
        if (!scrollOnNextLayout.current) return;
        scrollOnNextLayout.current = false;
        scrollRef.current?.scrollToEnd({ animated: !reduced });
      }}
      footer={
        <View style={s.composer}>
          <TextInput
            accessibilityLabel="Ask the farming assistant"
            placeholder="Ask about your farm"
            placeholderTextColor={c.muted}
            value={draft}
            onChangeText={setDraft}
            maxLength={350}
            multiline
            returnKeyType="send"
            submitBehavior="submit"
            onSubmitEditing={() => submit(draft)}
            style={s.input}
          />
          <FarmPressable
            accessibilityRole="button"
            accessibilityLabel="Send question"
            onPress={() => submit(draft)}
            disabled={!draft.trim()}
            style={[s.send, !draft.trim() && s.sendDisabled]}
          >
            <FarmIcon name="forward" size={21} color={c.white} />
          </FarmPressable>
        </View>
      }
    >
      <View style={s.intro}>
        <View style={s.introIcon}>
          <FarmIcon name="sprout" size={25} color={c.forest} />
        </View>
        <View style={s.introCopy}>
          <Text accessibilityRole="header" style={common.sectionTitle}>
            Farming assistant
          </Text>
          <Text style={common.small}>
            Offline guide with preset replies for common farm tasks.
          </Text>
        </View>
      </View>

      {!turns.length && (
        <View style={common.section}>
          <Text accessibilityRole="header" style={s.promptTitle}>
            Try a question
          </Text>
          {guidePrompts.map((question) => (
            <FarmPressable
              key={question}
              accessibilityRole="button"
              onPress={() => submit(question)}
              style={s.prompt}
            >
              <Text style={s.promptCopy}>{question}</Text>
              <FarmIcon name="forward" size={16} color={c.forest} />
            </FarmPressable>
          ))}
        </View>
      )}

      {turns.map(({ question, reply }, index) => (
        <FarmReveal key={index} style={s.turn}>
          <View style={s.question}>
            <Text style={s.questionLabel}>You</Text>
            <Text style={s.questionText}>{question}</Text>
          </View>
          <View style={s.reply}>
            <Text style={s.replyLabel}>FarmEase guide</Text>
            <Text
              accessibilityLiveRegion={
                index === turns.length - 1 ? "polite" : "none"
              }
              style={common.body}
            >
              {reply.text}
            </Text>
            {reply.action && <DestinationLink {...reply.action} />}
          </View>
        </FarmReveal>
      ))}
    </HomeDestination>
  );
}

const s = StyleSheet.create({
  intro: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderRadius: 15,
    borderTopRightRadius: 28,
    backgroundColor: c.sage,
  },
  introIcon: {
    width: 43,
    height: 43,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.lime,
  },
  introCopy: { flex: 1, gap: 3 },
  promptTitle: { color: c.ink, fontSize: 15, fontWeight: "700" },
  prompt: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 11,
    backgroundColor: c.white,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  promptCopy: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
  },
  turn: { gap: 7 },
  question: {
    alignSelf: "flex-end",
    maxWidth: "88%",
    padding: 11,
    borderRadius: 13,
    borderBottomRightRadius: 4,
    backgroundColor: c.forest,
    gap: 3,
  },
  questionLabel: { color: c.lime, fontSize: 12, fontWeight: "700" },
  questionText: { color: c.white, fontSize: 15, lineHeight: 22 },
  reply: {
    alignSelf: "flex-start",
    width: "95%",
    padding: 11,
    borderRadius: 14,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    gap: 7,
  },
  replyLabel: { color: c.forest, fontSize: 13, fontWeight: "700" },
  composer: {
    ...inputStyles.frame,
    flexDirection: "row",
    gap: 7,
    alignItems: "flex-end",
    borderColor: c.line,
    backgroundColor: c.white,
    padding: 5,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    maxHeight: 110,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 15,
    lineHeight: 21,
    color: c.ink,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.forest,
  },
  sendDisabled: { backgroundColor: "#647461" },
});
