'use client';

import { Box, Pagination } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';

interface Props {
  count: number;
  page: number;
}

export function JobsPagination({ count, page }: Props) {
  const router = useRouter();
  const params = useSearchParams();

  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    const next = new URLSearchParams(params.toString());
    if (value <= 1) next.delete('page');
    else next.set('page', String(value));
    router.push(`/jobs?${next.toString()}`);
  };

  if (count <= 1) return null;

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
      <Pagination
        count={count}
        page={page}
        onChange={handleChange}
        color="primary"
        shape="rounded"
      />
    </Box>
  );
}
