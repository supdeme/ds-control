// 取一份数据：模型、轨迹。拼网页的时候换成打包好的那一份（site/build.mjs）
export const bytes = f => fetch(new URL('./' + f, import.meta.url)).then(a => { if (!a.ok) throw new Error(`${f}：${a.status}`); return a.arrayBuffer() })
