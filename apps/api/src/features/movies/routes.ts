import {
  movieDetailsQuerySchema,
  movieIdParamsSchema,
  movieListQuerySchema,
  movieSearchQuerySchema,
  type MovieDetails,
  type MovieList,
} from '@movie-booking/shared';
import { Router } from 'express';

import type { MoviesService } from '@/features/movies/service';
import { AppError } from '@/lib/app-error';

export function movieRoutes(movies: MoviesService) {
  const router = Router();

  router.get('/', async (req, res) => {
    const { status, city } = movieListQuerySchema.parse(req.query);
    const body: MovieList = { movies: await movies.list(status, city) };
    res.json(body);
  });

  router.get('/search', async (req, res) => {
    const { q } = movieSearchQuerySchema.parse(req.query);
    const body: MovieList = { movies: await movies.search(q) };
    res.json(body);
  });

  router.get('/:id', async (req, res) => {
    const { id } = movieIdParamsSchema.parse(req.params);
    const { city } = movieDetailsQuerySchema.parse(req.query);
    const movie: MovieDetails | null = await movies.get(id, city);
    if (!movie) throw new AppError(404, 'movie_not_found', 'This movie does not exist');
    res.json(movie);
  });

  return router;
}
