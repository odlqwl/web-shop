import { defineStore } from 'pinia'

let timer
export const useUi = defineStore('ui', {
  state: () => ({ msg: '', err: false }),
  actions: {
    toast(msg, err = false) {
      this.msg = msg
      this.err = err
      clearTimeout(timer)
      timer = setTimeout(() => (this.msg = ''), 2800)
    },
  },
})
