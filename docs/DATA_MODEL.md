# Save migration plan

Keep the empire database and campaigns table. Add a Hall of Fame table keyed by career identity. Decode v0 and v1 rows and files into v2 snapshots on read. Preserve original rows until saved. Retain existing economy indices, balances, city, RNG cursor, rank, personnel, chart series and dated logs. Discard pending decisions and future callbacks that use retired rules without applying their effects. Leave completed saves closed and identify gaps in earlier history. Unknown or damaged saves must stay individually recoverable.
