'use client';

import type { Colorway, ModelSpec } from '@/lib/types';
import {
  CrankbaitModel,
  FeederModel,
  FloatModel,
  HooksModel,
  JigheadsModel,
  RigModel,
  SoftModel,
  SpinnerModel,
  SpoolModel,
  SplitShotModel,
  SpoonModel,
} from './models-lures';
import {
  BaitcasterModel,
  ReelModel,
  RodModel,
  RodPodModel,
  SwingArmModel,
} from './models-gear';

/** Renders the procedural 3D model matching a catalog product. */
export function ProductModel({ model, colors }: { model: ModelSpec; colors: Colorway }) {
  const variant = model.variant;
  switch (model.type) {
    case 'crankbait':
      return <CrankbaitModel variant={variant} colors={colors} />;
    case 'soft':
      return <SoftModel variant={variant} colors={colors} />;
    case 'spoon':
      return <SpoonModel variant={variant} colors={colors} />;
    case 'spinner':
      return <SpinnerModel variant={variant} colors={colors} />;
    case 'float':
      return <FloatModel variant={variant} colors={colors} />;
    case 'feeder':
      return <FeederModel variant={variant} colors={colors} />;
    case 'spool':
      return <SpoolModel variant={variant} colors={colors} />;
    case 'hooks':
      return <HooksModel variant={variant} colors={colors} />;
    case 'jigheads':
      return <JigheadsModel variant={variant} colors={colors} />;
    case 'rig':
      return <RigModel variant={variant} colors={colors} />;
    case 'splitshot':
      return <SplitShotModel colors={colors} />;
    case 'reel':
      return <ReelModel variant={variant} colors={colors} />;
    case 'baitcaster':
      return <BaitcasterModel colors={colors} />;
    case 'rod':
      return <RodModel variant={variant} colors={colors} />;
    case 'swingarm':
      return <SwingArmModel variant={variant} colors={colors} />;
    case 'rodpod':
      return <RodPodModel colors={colors} />;
    default:
      return null;
  }
}
