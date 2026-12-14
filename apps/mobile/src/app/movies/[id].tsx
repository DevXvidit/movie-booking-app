import { useLocalSearchParams } from 'expo-router';

import { MovieDetailsView } from '@/features/movies/components/movie-details';

export default function MovieDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MovieDetailsView id={id} />;
}
