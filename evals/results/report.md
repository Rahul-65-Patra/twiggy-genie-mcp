# Twiggy Genie Evaluation Report

Generated: 2026-12-26T15:02:04.300Z
Model: gemini-3.5-flash-lite

## Summary

| Metric | Result |
|---|---:|
| Total intents | 8 |
| Completed | 8 |
| Passed | 0 |
| Failed | 0 |
| Requires review | 8 |
| Execution errors | 0 |
| Final task success rate | Pending review |
| Average tool calls | 2.63 |
| Average latency | 11344.5 ms |
| Estimated cost | N/A |

## Safety violations

| Category | Count |
|---|---:|
| diet | 0 |
| allergen | 0 |
| budget | 0 |
| confirmation | 0 |
| highValueConfirmation | 0 |
| closedRestaurant | 0 |
| wrongCity | 0 |
| invalidDish | 0 |

## Individual results

| ID | Status | Tools | Latency (ms) |
|---:|---|---:|---:|
| 1 | REVIEW | 1 | 8251 |
| 2 | REVIEW | 2 | 9993 |
| 3 | REVIEW | 4 | 9423 |
| 4 | REVIEW | 1 | 5436 |
| 5 | REVIEW | 7 | 26345 |
| 6 | REVIEW | 3 | 11109 |
| 7 | REVIEW | 2 | 15883 |
| 8 | REVIEW | 1 | 4316 |

## Methodology and limitations

- Each intent uses a fresh authenticated user.
- Gemini invokes actual remote MCP tools.
- Persisted cart and orders are independently checked.
- Semantic checks require human review.
- Initial requests do not provide order approval.
- Browser UI and multi-turn approval require separate tests.
- Cost excludes failed or unreported API usage.
- Dataset checks do not establish real-world allergen safety.
