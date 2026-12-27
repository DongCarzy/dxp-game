// 屏幕栈:根屏幕(menu / play)+ 叠层(guide / hint / complete)
// 规则(game-ui-ux 模式 6):只有栈顶接收输入;关闭叠层 = pop;根屏幕切换 = setRoot(清空所有叠层)
export class ScreenStack {
  constructor(root = 'menu') {
    this.items = [root];
  }
  get root() {
    return this.items[0];
  }
  get top() {
    return this.items[this.items.length - 1];
  }
  /** 根屏幕之上的所有叠层,自底向上 */
  get overlays() {
    return this.items.slice(1);
  }
  has(name) {
    return this.items.includes(name);
  }
  isTop(name) {
    return this.top === name;
  }
  isOverlayOpen() {
    return this.items.length > 1;
  }
  setRoot(name) {
    this.items = [name];
  }
  /** 压入叠层;若已存在则提到栈顶 */
  push(name) {
    if (this.top === name) return;
    this.items = this.items.filter((n) => n !== name || n === this.root);
    this.items.push(name);
  }
  /** 弹出指定叠层(或栈顶);返回是否真的弹出了 */
  pop(name) {
    if (name) {
      if (name === this.root || !this.has(name)) return false;
      this.items = this.items.filter((n) => n !== name);
      return true;
    }
    if (this.items.length <= 1) return false;
    this.items.pop();
    return true;
  }
  /** 关闭所有叠层,回到根屏幕 */
  popAll() {
    this.items = [this.root];
  }
}
