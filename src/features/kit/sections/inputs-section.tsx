import * as React from 'react'
import {
  Checkbox,
  Field,
  Input,
  Label,
  PasswordInput,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Switch,
  Textarea,
} from '@/components/ui'
import { DemoRow, ShowcaseBlock, StateLabel, StateStack } from './showcase'

/** Секция «Inputs» — текстовые поля, select, checkbox, switch, radio. */
export function InputsSection() {
  const [checked, setChecked] = React.useState(true)
  const [switchOn, setSwitchOn] = React.useState(true)
  const [radioVal, setRadioVal] = React.useState('one')
  const [plan, setPlan] = React.useState('free')

  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Text Input"
        description="Поле ввода: default / focus / disabled / error + placeholder."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Имя" htmlFor="in-default" hint="Обычное поле">
            <Input id="in-default" placeholder="Иван Петров" />
          </Field>
          <Field label="Email (disabled)" htmlFor="in-disabled">
            <Input id="in-disabled" placeholder="you@example.com" disabled />
          </Field>
          <Field label="Email (error)" htmlFor="in-error" error="Некорректный email">
            <Input
              id="in-error"
              placeholder="you@example.com"
              aria-invalid
              defaultValue="bad-email"
            />
          </Field>
          <StateStack>
            <StateLabel>Focus</StateLabel>
            <Input placeholder="Сфокусируйтесь сюда" readOnly />
          </StateStack>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Пароль"
        description="PasswordInput: кнопка-глазок переключает видимость, autoComplete подсказывает менеджеру паролей."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Пароль" htmlFor="in-password" hint="Минимум 8 символов">
            <PasswordInput
              id="in-password"
              placeholder="Введите пароль"
              autoComplete="new-password"
              defaultValue="qwerty123"
            />
          </Field>
          <Field
            label="Пароль (error)"
            htmlFor="in-password-error"
            error="Слишком короткий пароль"
          >
            <PasswordInput id="in-password-error" aria-invalid defaultValue="123" />
          </Field>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Числа, даты и время"
        description="Input принимает type: number / date / time / search. На Apple — системные контролы, на Windows — свои иконки."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Количество" htmlFor="in-number" hint="type=number, step 1">
            <Input id="in-number" type="number" min={1} step={1} defaultValue={1} />
          </Field>
          <Field label="Цена" htmlFor="in-price" hint="type=number, шаг 0,01">
            <Input id="in-price" type="number" step={0.01} min={0} placeholder="0,00" />
          </Field>
          <Field label="Дата" htmlFor="in-date" hint="type=date">
            <Input id="in-date" type="date" />
          </Field>
          <Field label="Время" htmlFor="in-time" hint="type=time">
            <Input id="in-time" type="time" />
          </Field>
          <Field label="Дата и время" htmlFor="in-datetime" hint="type=datetime-local">
            <Input id="in-datetime" type="datetime-local" />
          </Field>
          <Field label="Поиск" htmlFor="in-search" hint="type=search">
            <Input id="in-search" type="search" placeholder="Поиск по записям" />
          </Field>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Состояние ошибки"
        description="Подсветка (красное кольцо + фон) и текст под полем для всех типов полей."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Текст" htmlFor="err-text" error="Обязательное поле">
            <Input id="err-text" aria-invalid placeholder="Введите значение" />
          </Field>
          <Field label="Пароль" htmlFor="err-password" error="Пароль не совпадает">
            <PasswordInput id="err-password" aria-invalid defaultValue="qwerty" />
          </Field>
          <Field label="Число" htmlFor="err-number" error="Нужно целое число больше нуля">
            <Input id="err-number" type="number" aria-invalid defaultValue={0} />
          </Field>
          <Field label="Дата" htmlFor="err-date" error="Дата в прошлом">
            <Input id="err-date" type="date" aria-invalid defaultValue="2020-01-01" />
          </Field>
          <Field label="Время" htmlFor="err-time" error="Недопустимое время">
            <Input id="err-time" type="time" aria-invalid defaultValue="25:00" />
          </Field>
          <Field label="Поиск" htmlFor="err-search" error="Не найдено совпадений">
            <Input id="err-search" type="search" aria-invalid defaultValue="абракадабра" />
          </Field>
          <Field label="Многострочный" htmlFor="err-textarea" error="Не больше 200 символов">
            <Textarea id="err-textarea" aria-invalid rows={2} defaultValue="Слишком длинный текст" />
          </Field>
          <Field label="Селект" htmlFor="err-select" error="Тариф не выбран">
            <Select>
              <SelectTrigger id="err-select" aria-invalid>
                Выберите тариф
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="free">Бесплатный</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Textarea"
        description="Многострочное поле с resize-none (по дизайн-токенам)."
      >
        <Field label="О себе" htmlFor="bio-in" hint="До 200 символов">
          <Textarea id="bio-in" rows={4} placeholder="Коротко о себе…" />
        </Field>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Select"
        description="На Radix: клавиатура, focus-management, роли listbox."
      >
        <div className="max-w-xs">
          <Field label="Тариф" htmlFor="select-plan" required>
            <Select value={plan} onValueChange={setPlan}>
              <SelectTrigger id="select-plan">
                {plan === 'free' ? 'Бесплатный' : plan === 'pro' ? 'Pro' : 'Team'}
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="free">Бесплатный</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="team">Team</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Checkbox, Switch, Radio"
        description="Селективные элементы на Radix Primitive."
      >
        <DemoRow className="gap-8">
          <StateStack>
            <StateLabel>Checkbox</StateLabel>
            <Label className="inline-flex items-center gap-2">
              <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
              Принимаю условия
            </Label>
            <Label className="inline-flex items-center gap-2">
              <Checkbox checked disabled />
              Disabled
            </Label>
          </StateStack>

          <StateStack>
            <StateLabel>Switch</StateLabel>
            <Label className="inline-flex items-center gap-3">
              <Switch checked={switchOn} onCheckedChange={setSwitchOn} />
              Уведомления
            </Label>
            <Label className="inline-flex items-center gap-3">
              <Switch checked disabled />
              Disabled
            </Label>
          </StateStack>

          <StateStack>
            <StateLabel>Radio</StateLabel>
            <RadioGroup value={radioVal} onValueChange={setRadioVal}>
              <Label className="inline-flex items-center gap-2">
                <RadioGroupItem value="one" /> Вариант 1
              </Label>
              <Label className="inline-flex items-center gap-2">
                <RadioGroupItem value="two" /> Вариант 2
              </Label>
            </RadioGroup>
          </StateStack>

          <StateStack className="max-w-56">
            <StateLabel>Многострочный текст</StateLabel>
            <Label className="flex items-center gap-2">
              <Checkbox defaultChecked />
              <span>
                Длинная подпись в несколько строк — чекбокс остаётся по центру блока
              </span>
            </Label>
          </StateStack>
        </DemoRow>
      </ShowcaseBlock>
    </div>
  )
}
