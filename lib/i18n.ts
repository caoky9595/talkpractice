export type Language = "vi" | "en";

export const dictionary = {
  vi: {
    homeTitle: "Luyện tập trước khi vào trận thật",
    homeSubtitle:
      "Luyện phỏng vấn xin việc hoặc luyện Speaking IELTS với AI — nhận feedback thẳng thắn, chuẩn bị kỹ càng trước khi bước vào buổi thi/phỏng vấn thật.",
    homeDisclaimer: "Đây là công cụ luyện tập trước — không dùng trong buổi thi hoặc phỏng vấn thật.",
    footerDisclaimer:
      "Mock Interview Copilot là công cụ luyện tập giúp bạn chuẩn bị trước, không dùng trong buổi phỏng vấn thật. CV, job description và câu trả lời của bạn được gửi tới Google Gemini API để tạo feedback, không chia sẻ với nhà tuyển dụng hay bên thứ ba.",

    intakeTitle: "Bắt đầu một phiên luyện tập",
    intakeSubtitle:
      "Dán CV và job description bạn đang chuẩn bị. Chúng tôi sẽ tạo câu hỏi phỏng vấn phù hợp dựa trên cả hai.",
    cvLabel: "CV / Resume của bạn",
    cvPlaceholder: "Dán nội dung CV hoặc resume của bạn vào đây...",
    jdLabel: "Job Description mục tiêu",
    jdPlaceholder: "Dán job description bạn đang chuẩn bị cho vị trí này...",
    startSessionButton: "Bắt đầu phiên luyện tập",
    generatingQuestions: "Đang tạo câu hỏi cho bạn...",
    errorBothRequired: "Vui lòng dán cả CV và job description.",
    errorGeneric: "Đã có lỗi xảy ra. Vui lòng thử lại.",

    uploadFileButton: "📎 Tải file lên (.pdf, .docx, .txt)",
    uploadingFile: "Đang đọc file...",

    questionOf: "Câu hỏi {current} / {total}",
    categoryBehavioral: "Hành vi",
    categoryTechnical: "Kỹ thuật",
    categoryRoleSpecific: "Theo vị trí",
    difficultyEasy: "dễ",
    difficultyMedium: "trung bình",
    difficultyHard: "khó",
    answerPlaceholder: "Nhập câu trả lời của bạn...",
    submitAnswerButton: "Gửi câu trả lời",
    evaluatingAnswer: "Đang đánh giá câu trả lời của bạn...",
    startRecording: "Ghi âm câu trả lời",
    stopRecording: "Dừng ghi âm",
    listeningIndicator: "Đang nghe...",
    speakQuestion: "Nghe câu hỏi",

    feedbackTitle: "Feedback",
    scoreLabel: "Điểm",
    strengthsLabel: "Điểm mạnh",
    weaknessesLabel: "Cần cải thiện",
    starCheckLabel: "Kiểm tra STAR",
    starSituation: "situation",
    starTask: "task",
    starAction: "action",
    starResult: "result",
    suggestedImprovementLabel: "Gợi ý cải thiện",
    idealAnswerLabel: "Một câu trả lời tốt hơn nên có",
    nextQuestionButton: "Câu hỏi tiếp theo",
    seeSummaryButton: "Xem tổng kết phiên",

    summaryTitle: "Tổng kết phiên luyện tập",
    generatingSummary: "Đang tạo báo cáo tổng kết...",
    overallScoreLabel: "Điểm tổng thể",
    behavioralScoreLabel: "Hành vi",
    technicalScoreLabel: "Kỹ thuật",
    roleSpecificScoreLabel: "Theo vị trí",
    keyStrengthsLabel: "Điểm mạnh nổi bật",
    improvementThemesLabel: "Chủ đề cần cải thiện",
    focusAreasLabel: "Nên tập trung luyện tập tiếp theo",
    startAnotherSessionButton: "Bắt đầu phiên khác",

    sessionNotFound:
      "Không tìm thấy phiên luyện tập này. Có thể phiên đã hết hạn — dữ liệu chỉ được lưu trong tab hiện tại của bạn.",
    startNewSessionButton: "Bắt đầu phiên mới",
    loadingText: "Đang tải...",
    retryButton: "Thử lại",

    homeInterviewCardTitle: "Luyện phỏng vấn xin việc",
    homeInterviewCardDesc: "Dán CV + job description, luyện trả lời và nhận feedback chi tiết.",
    homeIeltsCardTitle: "Luyện Speaking IELTS",
    homeIeltsCardDesc:
      "Hội thoại với AI examiner theo đúng 3 phần thi Speaking IELTS, chấm điểm theo 4 tiêu chí chính thức.",
    backToHome: "← Về trang chủ",

    ieltsIntroTitle: "Luyện Speaking IELTS",
    ieltsIntroSubtitle:
      "Trò chuyện với AI examiner qua đủ 3 phần: Part 1 (giới thiệu bản thân), Part 2 (nói dài theo cue card), Part 3 (thảo luận sâu hơn). Trả lời bằng giọng nói hoặc gõ chữ — luôn bằng tiếng Anh, giống bài thi thật.",
    ieltsIntroDisclaimer:
      "Điểm Pronunciation chỉ là ước tính dựa trên văn bản chuyển từ giọng nói (không phân tích âm thanh thật), nên độ chính xác có giới hạn — bạn nên tự nghe lại phần ghi âm của mình để đánh giá phát âm kỹ hơn.",
    ieltsStartButton: "Bắt đầu bài thi thử",

    ieltsPart1Label: "Part 1 — Giới thiệu bản thân",
    ieltsPart2Label: "Part 2 — Nói dài (Cue Card)",
    ieltsPart3Label: "Part 3 — Thảo luận",
    ieltsQuestionOf: "Câu {current}/{total}",
    ieltsPrepTitle: "Thời gian chuẩn bị (1 phút)",
    ieltsPrepDone: "Bắt đầu nói",
    ieltsSpeakingTimeLabel: "Thời gian nói (gợi ý tối đa 2 phút)",
    ieltsCueCardPointsLabel: "Bạn nên nói về:",
    ieltsYourAnswerPlaceholder: "Nhập hoặc nói câu trả lời của bạn bằng tiếng Anh...",
    ieltsSubmitButton: "Gửi câu trả lời",
    ieltsGeneratingNext: "AI examiner đang chuẩn bị câu tiếp theo...",
    ieltsFinishAndScoreButton: "Kết thúc & xem kết quả",
    ieltsGeneratingScore: "Đang chấm điểm bài thi của bạn...",

    ieltsScoreTitle: "Kết quả Speaking IELTS",
    ieltsOverallBandLabel: "Band điểm tổng",
    ieltsPronunciationCaveat:
      "* Điểm Pronunciation ước tính từ văn bản, không phân tích âm thanh thật.",
    ieltsKeyStrengthsLabel: "Điểm mạnh",
    ieltsKeyImprovementLabel: "Cần cải thiện",
    ieltsStartAnotherButton: "Luyện bài thi khác",

    ieltsLevelPickerTitle: "Trình độ tiếng Anh hiện tại của bạn?",
    ieltsLevelBeginner: "Mới bắt đầu (khoảng Band 4-5)",
    ieltsLevelIntermediate: "Trung bình (khoảng Band 5.5-6.5)",
    ieltsLevelAdvanced: "Khá tốt (khoảng Band 7+)",
    ieltsLevelAuto: "Không chắc — để AI tự đánh giá",
    ieltsHistoryHint: "Lần luyện gần đây: trung bình Band {band}. Điểm yếu nhất: {criterion}.",
    ieltsQuickFeedbackLabel: "💡 Gợi ý nhanh",
    ieltsContinuousModeHint:
      "🎙️ Mic tự động lắng nghe — nói tự nhiên, câu trả lời sẽ tự gửi sau khi bạn dừng nói vài giây. Bạn vẫn có thể gõ tay hoặc bấm gửi bất cứ lúc nào.",
  },
  en: {
    homeTitle: "Practice before the real thing",
    homeSubtitle:
      "Practice job interviews or IELTS Speaking with AI — get honest feedback and walk in prepared before the real exam or interview.",
    homeDisclaimer: "This is a practice tool for rehearsing ahead of time — not for use during a real exam or interview.",
    footerDisclaimer:
      "Mock Interview Copilot is a practice tool to help you rehearse and improve your answers ahead of time. It is not designed or intended for use during an actual live interview. Your CV, job description, and answers are sent to Google's Gemini API to generate feedback and are not shared with employers or third parties.",

    intakeTitle: "Start a practice session",
    intakeSubtitle:
      "Paste your CV and the job description you're preparing for. We'll generate tailored interview questions based on both.",
    cvLabel: "Your CV / Resume",
    cvPlaceholder: "Paste your CV or resume text here...",
    jdLabel: "Target Job Description",
    jdPlaceholder: "Paste the job description you're preparing for...",
    startSessionButton: "Start practice session",
    generatingQuestions: "Generating your questions...",
    errorBothRequired: "Please paste both your CV and the job description.",
    errorGeneric: "Something went wrong. Please try again.",

    uploadFileButton: "📎 Upload a file (.pdf, .docx, .txt)",
    uploadingFile: "Reading file...",

    questionOf: "Question {current} of {total}",
    categoryBehavioral: "Behavioral",
    categoryTechnical: "Technical",
    categoryRoleSpecific: "Role-specific",
    difficultyEasy: "easy",
    difficultyMedium: "medium",
    difficultyHard: "hard",
    answerPlaceholder: "Type your answer here...",
    submitAnswerButton: "Submit answer",
    evaluatingAnswer: "Evaluating your answer...",
    startRecording: "Record answer",
    stopRecording: "Stop recording",
    listeningIndicator: "Listening...",
    speakQuestion: "Listen to question",

    feedbackTitle: "Feedback",
    scoreLabel: "Score",
    strengthsLabel: "Strengths",
    weaknessesLabel: "Areas to improve",
    starCheckLabel: "STAR check",
    starSituation: "situation",
    starTask: "task",
    starAction: "action",
    starResult: "result",
    suggestedImprovementLabel: "Suggested improvement",
    idealAnswerLabel: "What a stronger answer would include",
    nextQuestionButton: "Next question",
    seeSummaryButton: "See session summary",

    summaryTitle: "Session summary",
    generatingSummary: "Generating your report...",
    overallScoreLabel: "Overall score",
    behavioralScoreLabel: "Behavioral",
    technicalScoreLabel: "Technical",
    roleSpecificScoreLabel: "Role-specific",
    keyStrengthsLabel: "Key strengths",
    improvementThemesLabel: "Improvement themes",
    focusAreasLabel: "Recommended focus areas for next time",
    startAnotherSessionButton: "Start another session",

    sessionNotFound:
      "We couldn't find this practice session. It may have expired — sessions are only kept for your current browser tab.",
    startNewSessionButton: "Start a new session",
    loadingText: "Loading...",
    retryButton: "Try again",

    homeInterviewCardTitle: "Job Interview Practice",
    homeInterviewCardDesc: "Paste your CV + job description, practice answers, get detailed feedback.",
    homeIeltsCardTitle: "IELTS Speaking Practice",
    homeIeltsCardDesc:
      "Have a conversation with an AI examiner across all 3 IELTS Speaking parts, scored on the 4 official criteria.",
    backToHome: "← Back to home",

    ieltsIntroTitle: "IELTS Speaking Practice",
    ieltsIntroSubtitle:
      "Talk with an AI examiner across all 3 parts: Part 1 (introduction), Part 2 (long turn with a cue card), Part 3 (discussion). Answer by voice or by typing — always in English, just like the real test.",
    ieltsIntroDisclaimer:
      "The Pronunciation score is estimated from your speech-to-text transcript, not real audio analysis, so its accuracy is limited — listen back to your own recording for a more accurate pronunciation check.",
    ieltsStartButton: "Start a mock test",

    ieltsPart1Label: "Part 1 — Introduction",
    ieltsPart2Label: "Part 2 — Long Turn (Cue Card)",
    ieltsPart3Label: "Part 3 — Discussion",
    ieltsQuestionOf: "Question {current}/{total}",
    ieltsPrepTitle: "Preparation time (1 minute)",
    ieltsPrepDone: "Start speaking",
    ieltsSpeakingTimeLabel: "Speaking time (up to 2 minutes suggested)",
    ieltsCueCardPointsLabel: "You should say:",
    ieltsYourAnswerPlaceholder: "Type or speak your answer in English...",
    ieltsSubmitButton: "Submit answer",
    ieltsGeneratingNext: "The examiner is preparing the next question...",
    ieltsFinishAndScoreButton: "Finish & see results",
    ieltsGeneratingScore: "Scoring your test...",

    ieltsScoreTitle: "IELTS Speaking Results",
    ieltsOverallBandLabel: "Overall Band",
    ieltsPronunciationCaveat:
      "* Pronunciation score is estimated from text, not real audio analysis.",
    ieltsKeyStrengthsLabel: "Strengths",
    ieltsKeyImprovementLabel: "Areas to improve",
    ieltsStartAnotherButton: "Practice another test",

    ieltsLevelPickerTitle: "What's your current English level?",
    ieltsLevelBeginner: "Just starting out (roughly Band 4-5)",
    ieltsLevelIntermediate: "Intermediate (roughly Band 5.5-6.5)",
    ieltsLevelAdvanced: "Fairly strong (roughly Band 7+)",
    ieltsLevelAuto: "Not sure — let AI figure it out",
    ieltsHistoryHint: "Your recent average: Band {band}. Weakest area: {criterion}.",
    ieltsQuickFeedbackLabel: "💡 Quick tip",
    ieltsContinuousModeHint:
      "🎙️ The mic is listening automatically — speak naturally, your answer will be sent a few seconds after you stop talking. You can still type or submit manually anytime.",
  },
} satisfies Record<Language, Record<string, string>>;

export type DictionaryKey = keyof typeof dictionary.vi;

export function translate(
  language: Language,
  key: DictionaryKey,
  vars?: Record<string, string | number>
): string {
  let text: string = dictionary[language][key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}

export const SPEECH_LANG: Record<Language, string> = {
  vi: "vi-VN",
  en: "en-US",
};

export const LANGUAGE_NAME: Record<Language, string> = {
  vi: "Vietnamese",
  en: "English",
};
