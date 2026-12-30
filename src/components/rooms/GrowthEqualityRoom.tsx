import React from 'react';
import { Investigation, RoutePage } from '../../types';
import { PhysicalInvestigationEnv } from './PhysicalInvestigationEnv';

interface GrowthEqualityRoomProps {
  investigation: Investigation;
  onNavigate: (page: RoutePage, id?: string) => void;
}

export const GrowthEqualityRoom: React.FC<GrowthEqualityRoomProps> = ({
  investigation,
  onNavigate,
}) => {
  return <PhysicalInvestigationEnv investigation={investigation} onNavigate={onNavigate} />;
};
