import { useState } from 'react'
import { IconHourglassHigh, IconLock, IconLockOpen } from '@tabler/icons-react'
import { mount, Field, Action, Info, Copy, form, left, fmtTime } from './common'
import { seal, open } from './seal'
import './theme.css'
function Create({ write, run, api }) {
  const [mode, set] = useState('drand'),
    [when, choose] = useState('60'),
    [text, type] = useState('')
  return (
    <form
      onSubmit={(e) => {
        let f = form(e)
        run(async () => {
          const unlock =
            when === 'pick'
              ? Math.floor(new Date(f.date).getTime() / 1000)
              : Math.floor(Date.now() / 1000) + Number(when)
          if (!text.trim() || !f.title.trim()) throw Error('请填写标题和正文。')
          if (!(unlock > Date.now() / 1000 + 5)) throw Error('请选择至少 6 秒后的时间。')
          const data = await seal(text, unlock, mode === 'drand', api)
          await write('seal', f.title.trim(), ...data)
        })
      }}
    >
      <h2>写给未来的信</h2>
      <Field label="公开标题" name="title" placeholder="例如，一年后的今天" maxLength={16} />
      <Field label="加密正文" tip={text.length + ' / 300'}>
        <textarea
          name="message"
          required
          maxLength={300}
          value={text}
          onChange={(e) => type(e.target.value)}
          placeholder="现在写下答案，到那天再揭晓。"
        />
      </Field>
      <div className="pair">
        <Field label="何时公开">
          <select value={when} onChange={(e) => choose(e.target.value)}>
            <option value="15">15 秒后</option>
            <option value="60">1 分钟后</option>
            <option value="86400">明天此刻</option>
            <option value="pick">指定日期</option>
          </select>
        </Field>
        <Field label="解锁方式">
          <select value={mode} onChange={(e) => set(e.target.value)}>
            <option value="drand">drand 时间锁</option>
            <option value="local">本机托管演示</option>
          </select>
        </Field>
      </div>
      {when === 'pick' && <Field label="本地时间" type="datetime-local" name="date" />}
      <p className="hint">
        {mode === 'drand'
          ? '到期后需联网读取 drand 信标，任何人都能打开。'
          : '离线可用。本机管理员能提前读取密钥，仅供演示。'}
      </p>
      <Action>加密并封存</Action>
    </form>
  )
}
function Detail({ row: r, now, run, api }) {
  const [text, set] = useState(''),
    wait = r.unlock - now
  return (
    <>
      <h2>{r.label}</h2>
      <div className="panel center">
        {wait > 0 ? <IconLock /> : <IconLockOpen />}
        <div>
          <b>{wait > 0 ? left(wait) : '已到公开时间'}</b>
        </div>
        <p className="hint">{fmtTime(r.unlock)} 公开</p>
      </div>
      <Info
        items={[
          ['封存人', <Copy value={r.author} />],
          ['解锁方式', +r.beacon ? 'drand · 第 ' + r.beacon + ' 轮' : '本机托管演示'],
          ['链上密文', <Copy value={r.payload} />],
        ]}
      />
      {text ? (
        <div className="letter">
          <p>{text}</p>
          <button className="text" onClick={() => set('')}>
            收起正文
          </button>
        </div>
      ) : (
        <button
          className="primary"
          disabled={wait > 0}
          onClick={() => run(async () => set(await open(r, api)))}
        >
          {wait > 0 ? '等待解锁' : '解密并阅读'}
        </button>
      )}
      <p className="hint">
        {+r.beacon
          ? '由浏览器取得公开信标并解密，发布信标可能有几秒延迟。'
          : '由本地服务按时交出密钥。管理员有能力提前查看。'}
      </p>
    </>
  )
}
mount(
  {
    name: 'TimeCapsule',
    icon: IconHourglassHigh,
    nav: '写一封信',
    list: '胶囊档案',
    sub: '新建时间胶囊',
    eyebrow: 'Time-locked letters',
    lines: ['把此刻，', '寄给未来'],
    cta: '写一封信',
    duration: '01:00',
    intro: '写下今天的预测、约定或祝福。让时间替你保守秘密，到约定的那一刻，再一起读。',
    create: 'seal',
    status: (r, n) => (r.unlock > n ? '封存中' : '可以阅读'),
    help: [
      '标题和时间始终公开，正文在浏览器加密后才写入合约。请勿在标题中放入秘密。',
      'drand 模式使用未来一轮的公开信标解密，到期后需要联网。本机托管仅适合断网演示，管理员能看到私钥。',
      '打开胶囊档案，选择已到期的信，点击解密。任何持有密文并取得相应解密材料的人都能读。',
    ],
  },
  Create,
  Detail,
)
