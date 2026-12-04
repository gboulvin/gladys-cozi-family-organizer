// Shared fixtures: a fake Cozi client, no network.
export const user = { selector: 'alice', first_name: 'Alice', language: 'en' };

export function fakeConnect(appointmentsByMonth) {
  const calls = [];
  const connect = async (credentials) => {
    calls.push(credentials);
    return {
      async monthAppointments(year, month) {
        return appointmentsByMonth[`${year}-${month}`] ?? [];
      },
    };
  };
  connect.calls = calls;
  return connect;
}
