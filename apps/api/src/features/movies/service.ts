import type { MovieDetails, MovieListStatus, MovieSummary } from '@movie-booking/shared';
import { and, asc, desc, eq, gt, ilike, not, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { movies } from '@/db/schema';

const LIST_LIMIT = 40;

export type MoviesService = {
  list: (status: MovieListStatus, city?: string) => Promise<MovieSummary[]>;
  search: (text: string) => Promise<MovieSummary[]>;
  get: (id: string, city?: string) => Promise<MovieDetails | null>;
};

const nowShowingIn = (city?: string) => sql<boolean>`exists (
  select 1 from showtimes st
  join cinemas c on c.id = st.cinema_id
  join partners p on p.id = c.partner_id
  where st.movie_id = "movies"."id"
    and st.status = 'scheduled'
    and st.starts_at > now()
    and c.status = 'active'
    and p.status = 'approved'
    ${city ? sql`and c.city_id = (select ct.id from cities ct where ct.slug = ${city})` : sql``}
)`;

const genreNames = sql<string[]>`coalesce((
  select array_agg(g.name order by g.name)
  from movie_genres mg join genres g on g.id = mg.genre_id
  where mg.movie_id = "movies"."id"
), '{}')`;

const summaryColumns = {
  id: movies.id,
  title: movies.title,
  posterPath: movies.posterPath,
  releaseDate: movies.releaseDate,
  runtimeMinutes: movies.runtimeMinutes,
  originalLanguage: movies.originalLanguage,
  certificate: movies.certificate,
  genres: genreNames,
};

export function createMoviesService(db: Database): MoviesService {
  return {
    list(status, city) {
      const query = db.select(summaryColumns).from(movies);
      if (status === 'now_showing') {
        return query.where(nowShowingIn(city)).orderBy(desc(movies.popularity), asc(movies.title)).limit(LIST_LIMIT);
      }
      return query
        .where(and(gt(movies.releaseDate, sql`current_date`), not(nowShowingIn(city))))
        .orderBy(asc(movies.releaseDate), desc(movies.popularity))
        .limit(LIST_LIMIT);
    },

    search(text) {
      const pattern = `%${text.replace(/[\\%_]/g, '\\$&')}%`;
      return db
        .select(summaryColumns)
        .from(movies)
        .where(ilike(movies.title, pattern))
        .orderBy(desc(movies.popularity), asc(movies.title))
        .limit(LIST_LIMIT);
    },

    async get(id, city) {
      const [movie] = await db
        .select({
          ...summaryColumns,
          originalTitle: movies.originalTitle,
          overview: movies.overview,
          backdropPath: movies.backdropPath,
          trailerYoutubeKey: movies.trailerYoutubeKey,
          cast: movies.cast,
          isNowShowing: nowShowingIn(city),
        })
        .from(movies)
        .where(eq(movies.id, id));
      return movie ?? null;
    },
  };
}
