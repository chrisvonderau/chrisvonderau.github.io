import {startGame} from './app.js';
import {readout} from './readout.js';

readout();
startGame().catch(error=>{
  readout(/webgl/i.test(error?.message)?'graphics':'error');
  console.error(error);
});
