:root{--bg:#f7f5f0;--panel:#fff;--ink:#1c1c1c;--muted:#5c5c5c;--line:#d9d5cc;--accent:#1a5d3a}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Georgia,'Times New Roman',serif;padding-top:64px}
.topbar{position:fixed;top:0;left:0;right:0;height:56px;background:var(--panel);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;padding:0 14px;z-index:50}
.btn{font:13px/1.3 system-ui,sans-serif;background:var(--panel);color:var(--accent);border:1px solid var(--line);border-radius:6px;padding:8px 12px;cursor:pointer;text-decoration:none;white-space:nowrap}
.btn:hover{border-color:var(--accent)}
.burger{font-size:14px}
.searchwrap{position:relative;flex:1;min-width:0}
.searchwrap input{width:100%;font:13px/1.4 system-ui,sans-serif;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
.results{position:absolute;top:calc(100% + 4px);left:0;right:0;max-height:320px;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:8px;z-index:70;box-shadow:0 6px 18px rgba(0,0,0,.12)}
.results button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:8px 10px;font:13px/1.35 system-ui,sans-serif;color:var(--ink);cursor:pointer}
.results button:hover{background:var(--bg)}
.results small{display:block;color:var(--muted)}
.results .empty{padding:10px;color:var(--muted);font:13px/1.4 system-ui,sans-serif}
.overlay{position:fixed;inset:56px 0 0;background:rgba(0,0,0,.25);z-index:55;display:none}
.overlay.show{display:block}
.drawer{position:fixed;top:56px;left:0;bottom:0;width:min(360px,90vw);background:var(--panel);border-right:1px solid var(--line);z-index:60;transform:translateX(-105%);transition:transform .18s ease;display:flex;flex-direction:column}
.drawer.open{transform:none}
.drawer .head{padding:14px;border-bottom:1px solid var(--line)}
.drawer h2{font:15px/1.3 system-ui,sans-serif;margin:0 0 10px}
.drawer input{width:100%;font:13px/1.4 system-ui,sans-serif;padding:8px;border:1px solid var(--line);border-radius:6px}
.drawer .list{overflow:auto;padding:8px 10px 24px;flex:1}
.drawer a{display:block;text-decoration:none;color:var(--ink);font:13px/1.4 system-ui,sans-serif;padding:6px 8px;border-bottom:1px solid var(--line)}
.drawer a:hover{background:var(--bg)}
.drawer a span{color:var(--muted);margin-left:6px}
.drawerRow{display:flex;align-items:center;border-bottom:1px solid var(--line)}
.drawerRow a{flex:1;border-bottom:0}
.help{flex:0 0 20px;width:20px;height:20px;border-radius:50%;border:1px solid var(--line);background:var(--bg);color:var(--accent);font:12px/18px system-ui,sans-serif;text-align:center;padding:0;margin-right:6px;cursor:pointer}
.help:hover{border-color:var(--accent)}
.formNote{font:12px/1.45 system-ui,sans-serif;color:var(--muted);background:var(--bg);margin:0;padding:8px 10px;border-bottom:1px solid var(--line)}
.jump{display:block;text-align:center;text-decoration:none;margin:0 10px 10px}
main{max-width:860px;margin:0 auto;padding:24px 16px 60px}
.kicker{font:12px/1.4 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.12em;color:var(--accent)}
h1{font-size:34px;margin:8px 0 4px;line-height:1.15}
h2{font-size:20px;margin:0 0 6px}
.sub{color:var(--muted);font:14px/1.5 system-ui,sans-serif;margin-bottom:18px}
.notice{background:#fff8e6;border:1px solid #e8cf9a;border-radius:8px;padding:12px 14px;font:14px/1.5 system-ui,sans-serif;margin-bottom:18px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:20px;margin:16px 0;scroll-margin-top:70px}
.meta{font:12px/1.4 system-ui,sans-serif;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
ul{margin:12px 0;padding-left:22px}li{margin:6px 0}
.why{font-style:italic;margin-top:12px}
.meaning{margin-top:14px;padding:10px 12px;border-left:3px solid var(--accent);background:var(--surface-2,#f2efe8);border-radius:0 var(--radius,6px) var(--radius,6px) 0}
.meaning p{margin:4px 0 0;font-size:14px}
.note{font:13px/1.5 system-ui,sans-serif;color:var(--muted);margin:8px 0 0}
a{color:var(--accent)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.chip{font:12px/1.3 system-ui,sans-serif;background:var(--bg);border:1px solid var(--line);border-radius:99px;padding:5px 10px;cursor:pointer;color:var(--accent)}
.chip.current{border-color:var(--accent);background:var(--panel)}
.controls{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:18px 0 8px;font:13px/1.4 system-ui,sans-serif}
select{font:13px/1.4 system-ui,sans-serif;padding:8px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink)}
.count{color:var(--muted);margin-left:auto}
.plainnote{font:13px/1.5 system-ui,sans-serif;color:var(--muted);margin:4px 0 0}
footer{margin-top:30px;border-top:1px solid var(--line);padding-top:14px;color:var(--muted);font:13px/1.5 system-ui,sans-serif}
