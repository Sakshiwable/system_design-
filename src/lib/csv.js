export function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`)
        .join(','),
    )
    .join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function complaintsToCsv(complaints) {
  const header = [
    'Case ID',
    'Citizen',
    'Phone',
    'District',
    'Ward',
    'Category',
    'Priority',
    'Status',
    'Channel',
    'Officer',
    'Subject',
    'Opened',
    'Resolved',
    'SLA hours',
    'Rating',
  ]
  const rows = complaints.map((item) => [
    item.id,
    item.citizen,
    item.phone,
    item.district,
    item.ward,
    item.category,
    item.priority,
    item.status,
    item.channel,
    item.officer,
    item.subject,
    item.createdAt,
    item.resolvedAt || '',
    item.slaHours,
    item.feedback?.rating ?? '',
  ])
  return [header, ...rows]
}
