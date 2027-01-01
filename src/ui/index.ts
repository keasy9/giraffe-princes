import {createApp} from 'vue';
import App from './App.vue';

export function createUi(root: HTMLElement) {
    createApp(App).mount(root);
}
