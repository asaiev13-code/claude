# limits-band

A Claude Code mod that keeps your Claude plan limits always in sight: a row above the prompt shows the
5-hour and weekly windows with a small bar, the percent used and the time until each one resets.

```
5ч ▰▱▱▱▱▱▱▱▱▱ 13% · сброс через 4ч 36м     Неделя ▰▰▰▰▰▱▱▱▱▱ 50% · сброс через 2д 2ч
```

The bar is green below 70 %, yellow from 70 % and red from 90 %. Figures refresh after every turn and
whenever a window moves by a point. Collapse the row with `[-]` at its right end. Nothing is shown on an
API key, Bedrock or Vertex, where plan limits do not apply.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install limits-band --marketplace asaiev13-code/claude
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install limits-band --marketplace asaiev13-code/claude
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with
`asaiev13-code/claude`, then **Add plugin**.

## License

MIT
