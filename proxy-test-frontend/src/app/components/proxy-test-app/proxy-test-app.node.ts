import { ApplicationNode } from '@universal-robots/contribution-api';

export interface ProxyTestAppNode extends ApplicationNode {
  type: string;
  version: string;
}
