// 인형극에 쓰는 것을 엔진에 건네준다. 시작 파일(puppet.js)이 맨 먼저 불러온다.
import './book.js';
import { open } from '../../engine/book.js';
import * as cast from './cast.js';
import * as scenery from './scenery.js';
import * as props from './props.js';
import { PAD } from './pads.js';

open({ cast, scenery, props, pads: PAD, art: 'images/puppet/' });
