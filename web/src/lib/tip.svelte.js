// One tooltip for every chart. Hover and keyboard focus show the same content.
export const tip = $state({ on: false, x: 0, y: 0, title: '', lines: [] });

export function showTip(event, title, lines = []) {
	const t = event.currentTarget ?? event.target;
	let x = event.clientX;
	let y = event.clientY;
	if (x === undefined || (x === 0 && y === 0) || event.type === 'focus' || event.type === 'focusin') {
		const r = t.getBoundingClientRect();
		x = r.left + r.width / 2;
		y = r.top;
	}
	tip.on = true;
	tip.x = x;
	tip.y = y;
	tip.title = title;
	tip.lines = lines;
}
export function hideTip() {
	tip.on = false;
}
/** Spread on a mark: {...tipOn('Title', ['line'])} */
export function tipOn(title, lines) {
	const f = (e) => showTip(e, title, typeof lines === 'function' ? lines() : lines);
	return { onpointermove: f, onpointerleave: hideTip, onfocus: f, onblur: hideTip };
}
