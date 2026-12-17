import { skipToken, useQuery } from '@tanstack/react-query';
import { Navigate, useParams, useSearch } from '@tanstack/react-router';
import type { FC } from 'react';
import { inject } from '@/libraries/injection';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { CARTOGRAPHIE_API } from '../injection';
import { MessageDErreur, MessageDeChargement } from '../messages';

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const { id } = useParams({ from: '/lieux/$id' });
  const search: Record<string, string> = useSearch({ from: '/lieux/$id' });

  const searchParams = new URLSearchParams(search);

  const {
    data: lieu,
    isLoading,
    error
  } = useQuery({
    queryKey: ['lieu', id],
    queryFn: id ? () => api.fetchLieu(id) : skipToken
  });

  if (isLoading) {
    return <MessageDeChargement className='flex items-center justify-center h-full' />;
  }

  if (error || !lieu) {
    return <MessageDErreur className='flex items-center justify-center h-full'>Lieu non trouvé</MessageDErreur>;
  }

  if (!(lieu.region && lieu.departement)) {
    return <MessageDErreur className='flex items-center justify-center h-full'>Lieu non trouvé</MessageDErreur>;
  }

  const redirectPath = hrefWithSearchParams(`/${lieu.region}/${lieu.departement}/lieux/${id}`)(searchParams, ['page']);

  return <Navigate to={redirectPath} replace />;
};
