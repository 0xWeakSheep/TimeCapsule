import { useLanguage } from './locale'
import { useState } from 'react'
import { IconHourglassHigh, IconLock, IconLockOpen } from '@tabler/icons-react'
import { mount, Field, Action, Info, Copy, form, left, fmtTime } from './common'
import { seal, open } from './seal'
import './theme.css'
function Create({ write, run, api }) {
  const { t } = useLanguage()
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
          if (!text.trim() || !f.title.trim())
            throw Error(t('Enter a title and a message.', '请填写标题和正文。'))
          if (!(unlock > Date.now() / 1000 + 5))
            throw Error(
              t('Choose a time at least six seconds from now.', '请选择至少 6 秒后的时间。'),
            )
          const data = await seal(text, unlock, mode === 'drand', api)
          await write('seal', f.title.trim(), ...data)
        })
      }}
    >
      <h2>{t('Write a letter', '写给未来的信')}</h2>
      <Field
        label={t('Public title', '公开标题')}
        name="title"
        placeholder={t('A year from now', '例如，一年后的今天')}
        maxLength={16}
      />
      <Field label={t('Encrypted message', '加密正文')} tip={text.length + ' / 300'}>
        <textarea
          name="message"
          required
          maxLength={300}
          value={text}
          onChange={(e) => type(e.target.value)}
          placeholder={t('Write something to open later.', '现在写下答案，到那天再揭晓。')}
        />
      </Field>
      <div className="pair">
        <Field label={t('Open in', '何时公开')}>
          <select value={when} onChange={(e) => choose(e.target.value)}>
            <option value="15">{t('15 seconds', '15 秒后')}</option>
            <option value="60">{t('1 minute', '1 分钟后')}</option>
            <option value="86400">{t('24 hours', '明天此刻')}</option>
            <option value="pick">{t('Pick a date', '指定日期')}</option>
          </select>
        </Field>
        <Field label={t('Unlock method', '解锁方式')}>
          <select value={mode} onChange={(e) => set(e.target.value)}>
            <option value="drand">{t('drand timelock', 'drand 时间锁')}</option>
            <option value="local">{t('Local demo', '本机托管演示')}</option>
          </select>
        </Field>
      </div>
      {when === 'pick' && (
        <Field label={t('Local time', '本地时间')} type="datetime-local" name="date" />
      )}
      <p className="hint">
        {mode === 'drand'
          ? t(
              'Once the time comes, anyone online can use the drand beacon to read this letter.',
              '到期后需联网读取 drand 信标，任何人都能打开。',
            )
          : t(
              'Works offline. The local administrator can access the key early.',
              '离线可用。本机管理员能提前读取密钥，仅供演示。',
            )}
      </p>
      <Action>{t('Encrypt and seal', '加密并封存')}</Action>
    </form>
  )
}
function Detail({ row: r, now, run, api }) {
  const { t, lang } = useLanguage()
  const [text, set] = useState(''),
    wait = r.unlock - now
  return (
    <>
      <h2>{r.label}</h2>
      <div className="panel center">
        {wait > 0 ? <IconLock /> : <IconLockOpen />}
        <div>
          <b>{wait > 0 ? left(wait, t) : t('Ready to open', '已到公开时间')}</b>
        </div>
        <p className="hint">
          {t('Opens ', '')}
          {fmtTime(r.unlock, lang)}
          {t('', ' 公开')}
        </p>
      </div>
      <Info
        items={[
          [t('Author', '封存人'), <Copy value={r.author} />],
          [
            t('Unlock method', '解锁方式'),
            +r.beacon
              ? t('drand · Round ', 'drand · 第 ') + r.beacon + t('', ' 轮')
              : t('Local demo', '本机托管演示'),
          ],
          [t('On-chain ciphertext', '链上密文'), <Copy value={r.payload} />],
        ]}
      />
      {text ? (
        <div className="letter">
          <p>{text}</p>
          <button className="text" onClick={() => set('')}>
            {t('Hide message', '收起正文')}
          </button>
        </div>
      ) : (
        <button
          className="primary"
          disabled={wait > 0}
          onClick={() => run(async () => set(await open(r, api, t)))}
        >
          {wait > 0 ? t('Waiting to unlock', '等待解锁') : t('Decrypt and read', '解密并阅读')}
        </button>
      )}
      <p className="hint">
        {+r.beacon
          ? t(
              'Your browser retrieves the public beacon to decrypt the letter. It may arrive a few seconds late.',
              '由浏览器取得公开信标并解密，发布信标可能有几秒延迟。',
            )
          : t(
              'The local server releases the key on schedule. Its administrator has early access.',
              '由本地服务按时交出密钥。管理员有能力提前查看。',
            )}
      </p>
    </>
  )
}
mount(
  (t) => ({
    name: 'TimeCapsule',
    icon: IconHourglassHigh,
    nav: t('Write a letter', '写一封信'),
    list: t('Archive', '胶囊档案'),
    sub: t('New capsule', '新建时间胶囊'),
    lines: [t('Letters to', '把此刻，'), t('tomorrow.', '寄给未来')],
    cta: t('Write a letter', '写一封信'),
    duration: '01:00',
    create: 'seal',
    status: (r, n) => (r.unlock > n ? t('Sealed', '封存中') : t('Ready to open', '可以阅读')),
    help: [
      t(
        'Only the message is encrypted in your browser. The title and opening time are public, so keep secrets out of the title.',
        '标题和时间始终公开，正文在浏览器加密后才写入合约。请勿在标题中放入秘密。',
      ),
      t(
        'A drand timelock needs a future public beacon. Go online to read the letter after release. In the offline demo, the local administrator can see the key.',
        'drand 模式使用未来一轮的公开信标解密，到期后需要联网。本机托管仅适合断网演示，管理员能看到私钥。',
      ),
      t(
        'Choose a letter in the archive and decrypt it after release. Anyone with the ciphertext and the matching key or beacon can read it.',
        '打开胶囊档案，选择已到期的信，点击解密。任何持有密文并取得相应解密材料的人都能读。',
      ),
    ],
  }),
  Create,
  Detail,
)
