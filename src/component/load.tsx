import axios from "axios";
import {Emitter, jsx} from "../barebones";

const emitter = Emitter.instance();

export const Load = () => {
    emitter.on('json', function () {
        axios.get('/health.json')
            .then(resp => {
                console.log(JSON.stringify(resp.data));
                document.querySelector('.component>div')!.innerHTML = JSON.stringify(resp.data);
            })
            .catch(err => {
                console.log(err)
            })
    })

    emitter.on('add', function() {
        const val = document.querySelector('.component>bb')!
        val.innerHTML = `${parseInt(val.innerHTML)+1}`
    })

    return (<div className="component">
        I'm component, this is my counter: <bb>0</bb>
        <div></div>
        <div>
            <button onClick={() => {
                emitter.emit('add')
            }}>+1⚠️
            </button>
            <button onClick={() => {
                emitter.emit('hello')
            }}>修改数据
            </button>
            <button onClick={() => {
                emitter.emit('json')
            }}>加载数据
            </button>
        </div>
    </div>);
}