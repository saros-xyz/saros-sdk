import * as sarosSdk from './swap';
import * as sarosService from './common';
import * as sarosFunction from './functions';
import * as sarosFarm from './farm';
import * as sarosStake from './stake';
import { config, validateEnvironment } from './config/env';
import { validateSarosConfig } from './config/validate';

export default {
  ...sarosSdk,
  ...sarosService,
  ...sarosFunction,
  ...sarosFarm,
  ...sarosStake,
  config,
  validateEnvironment,
  validateSarosConfig,
};
