import { LieuCardSkeleton } from './LieuCardSkeleton';

type LieuxListSkeletonProps = {
  count?: number;
};

export const LieuxListSkeleton = ({ count = 6 }: LieuxListSkeletonProps) =>
  Array.from({ length: count }, (_, rang) => <LieuCardSkeleton key={`lieu-${rang}`} />);
