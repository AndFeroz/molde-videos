import React from 'react';
import { Composition } from 'remotion';
import { Video, type PropsVideo } from './render/Video';

export const Root: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    fps={30}
    width={1080}
    height={1920}
    durationInFrames={300}
    defaultProps={{ planoUrl: '', quadros: 300 } as PropsVideo}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Number(props.quadros) || 300) })}
  />
);
