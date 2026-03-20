export default function Table({ columns, rows, rowKey }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.header}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table__empty">
                No data
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey ? row[rowKey] : JSON.stringify(row)}>
                {columns.map((col) => {
                  const value =
                    typeof col.accessor === 'function'
                      ? col.accessor(row)
                      : row?.[col.accessor]

                  return (
                    <td key={col.header}>
                      {col.render ? col.render(value, row) : value}
                    </td>
                  )
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

