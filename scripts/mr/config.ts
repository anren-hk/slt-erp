import open from 'open';
import { getYuntiConfigDir } from './utils';

const dir = getYuntiConfigDir();
open(dir);
