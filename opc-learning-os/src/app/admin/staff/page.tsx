'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

export default function AdminStaff() {
  const [list, setList] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<any>({ username:'', password:'', full_name:'', email:'', role:'staff', department:'', position:'', phone:'' });
  const [editing, setEditing] = useState<any>(null);

  function load() {
    const url = new URL('/api/admin/users', window.location.origin);
    fetch(url.toString()).then(r=>r.json()).then(d=>{ if(d.ok) setList(d.users.filter((u:any)=>u.role==='admin' || u.role==='staff')); });
  }
  useEffect(load, []);

  async function add() {
    const r = await fetch('/api/admin/users', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(form) });
    const d = await r.json();
    if (d.ok) { setShowAdd(false); setForm({ username:'',password:'',full_name:'',email:'',role:'staff',department:'',position:'',phone:'' }); load(); }
    else alert(d.error || '添加失败');
  }

  async function save() {
    if (!editing) return;
    const r = await fetch(`/api/admin/users/${editing.id}`, { method:'PATCH', headers:{'content-type':'application/json'}, body: JSON.stringify(editing) });
    const d = await r.json();
    if (d.ok) { setEditing(null); load(); } else alert(d.error || '更新失败');
  }
  async function del(id: number) {
    if (!confirm('确认删除？')) return;
    const r = await fetch(`/api/admin/users/${id}`, { method:'DELETE' });
    const d = await r.json();
    if (d.ok) load(); else alert(d.error);
  }

  return (
    <Shell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">🧑‍🏫 人员管理</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">管理员、导师、运营 · 共 {list.length} 人</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn btn-primary">+ 新增员工</button>
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#0d1428]">
            <tr className="text-left text-xs text-[var(--text-muted)]">
              <th className="p-3">ID</th><th>用户名</th><th>姓名</th><th>角色</th><th>部门</th><th>岗位</th><th>邮箱</th><th>状态</th><th className="text-right p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id} className="border-t border-[var(--line)] hover:bg-[rgba(91,140,255,0.05)]">
                <td className="p-3">{u.id}</td><td>{u.username}</td><td>{u.full_name}</td>
                <td>{u.role==='admin' ? <span className="tag tag-orange">管理员</span> : <span className="tag tag-cyan">员工</span>}</td>
                <td className="text-[var(--text-muted)]">{u.department||'-'}</td>
                <td className="text-[var(--text-muted)]">{u.position||'-'}</td>
                <td className="text-[var(--text-muted)]">{u.email||'-'}</td>
                <td>{u.status==='active' ? <span className="tag tag-green">启用</span> : <span className="tag tag-orange">停用</span>}</td>
                <td className="text-right p-3 space-x-2">
                  <button onClick={()=>setEditing(u)} className="text-[var(--primary)] text-xs">编辑</button>
                  <button onClick={()=>del(u.id)} className="text-red-400 text-xs">删除</button>
                </td>
              </tr>
            ))}
            {list.length===0 && <tr><td colSpan={9} className="text-center py-8 text-[var(--text-muted)]">暂无员工</td></tr>}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <Modal onClose={()=>setShowAdd(false)} title="新增员工/导师">
          <div className="grid grid-cols-2 gap-3">
            <Field label="用户名"><input className="input" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} /></Field>
            <Field label="密码"><input className="input" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></Field>
            <Field label="姓名"><input className="input" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} /></Field>
            <Field label="邮箱"><input className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></Field>
            <Field label="角色">
              <select className="input" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
                <option value="staff">员工/导师</option><option value="admin">管理员</option>
              </select>
            </Field>
            <Field label="电话"><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></Field>
            <Field label="部门"><input className="input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})} /></Field>
            <Field label="岗位"><input className="input" value={form.position} onChange={e=>setForm({...form,position:e.target.value})} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={()=>setShowAdd(false)} className="btn">取消</button>
            <button onClick={add} className="btn btn-primary">保存</button>
          </div>
        </Modal>
      )}

      {editing && (
        <Modal onClose={()=>setEditing(null)} title={`编辑员工 #${editing.id}`}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="姓名"><input className="input" value={editing.full_name||''} onChange={e=>setEditing({...editing,full_name:e.target.value})} /></Field>
            <Field label="邮箱"><input className="input" value={editing.email||''} onChange={e=>setEditing({...editing,email:e.target.value})} /></Field>
            <Field label="角色">
              <select className="input" value={editing.role||'staff'} onChange={e=>setEditing({...editing,role:e.target.value})}>
                <option value="staff">员工/导师</option><option value="admin">管理员</option>
              </select>
            </Field>
            <Field label="状态">
              <select className="input" value={editing.status||'active'} onChange={e=>setEditing({...editing,status:e.target.value})}>
                <option value="active">启用</option><option value="disabled">停用</option>
              </select>
            </Field>
            <Field label="部门"><input className="input" value={editing.department||''} onChange={e=>setEditing({...editing,department:e.target.value})} /></Field>
            <Field label="岗位"><input className="input" value={editing.position||''} onChange={e=>setEditing({...editing,position:e.target.value})} /></Field>
          </div>
          <Field label="重置密码（留空则不变）"><input className="input" type="password" value={editing.password||''} onChange={e=>setEditing({...editing,password:e.target.value})} /></Field>
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={()=>setEditing(null)} className="btn">取消</button>
            <button onClick={save} className="btn btn-primary">保存</button>
          </div>
        </Modal>
      )}
    </Shell>
  );
}
function Field({ label, children }: any) { return <div className="mb-3"><label className="label">{label}</label>{children}</div>; }
function Modal({ children, title, onClose }: any) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="glass p-6 w-full max-w-2xl" onClick={e=>e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}
