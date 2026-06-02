function usersToCsv(users) {
  const headers = [
    'User ID',
    'Full Name',
    'Email',
    'Contact Number',
    'Role',
    'Status',
    'Last Login',
    'Registration Date',
  ];

  const escape = (val) => {
    const s = val == null ? '' : String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = users.map((u) =>
    [
      u.userId,
      u.fullName,
      u.email,
      u.contactNumber,
      u.role,
      u.status,
      u.lastLogin ? new Date(u.lastLogin).toISOString() : '',
      new Date(u.createdAt).toISOString(),
    ]
      .map(escape)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

module.exports = { usersToCsv };
