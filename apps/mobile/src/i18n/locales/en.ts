export const en = {
  common: {
    loading: 'Loading',
    somethingWrong: 'Something went wrong',
    tryAgain: 'Try again',
  },
  tabs: {
    movies: 'Movies',
    tickets: 'Tickets',
    profile: 'Profile',
  },
  movies: {
    emptyTitle: 'No movies yet',
    emptyMessage: 'Movies and showtimes will appear here.',
  },
  tickets: {
    emptyTitle: 'No tickets yet',
    emptyMessage: 'Tickets you book will appear here.',
  },
  serverStatus: {
    title: 'Server',
    api: 'API',
    database: 'Database',
    up: 'Connected',
    down: 'Not reachable',
    checking: 'Checking the server',
    unreachable: 'Could not reach the API at {{url}}',
  },
} as const;
