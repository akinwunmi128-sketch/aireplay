export const platforms=["ChatGPT","Gemini","Claude","Other"] as const;
export const prompt=(p:string)=>`Review the conversation history and memories you can actually access for 2026. Do not invent anything. Use null or [] when unsupported. Say what you could not access. Leave out passwords, health details and other people's private information.
Reply with ONLY one fenced code block labelled wrapped_data containing JSON:
{"schema_version":"1.0","report_year":2026,"ai_platform":"${p}","coverage":{"level":"full|partial|limited|unknown","description":""},"statistics":{"total_conversations":null,"total_messages":null,"most_active_month":null},"top_interests":[],"learning":[],"achievements":[],"weird_questions":[],"personality":{"description":"","traits":[]},"challenges":[],"discoveries":[],"forecast_2027":[],"year_summary":""}
Each list item is {"title":"","detail":"","status":"completed|in_progress|planned|unconfirmed"}; status only where it applies. traits is a list of strings.`;
