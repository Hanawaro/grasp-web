import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useToastStore } from '@/stores/toast'
import {
  profileFormSchema,
  defaultProfileValues,
  languageOptions,
  themePreferenceOptions,
  type ProfileFormValues,
} from './profile-schema'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

/*
 * Форма настройки профиля. Container/Presentational через сам React Hook Form:
 * компонент — «контейнер» бизнес-логики (валидация, submit), поля остаются
 * глупыми presentational. Zod-схема — единый источник типов и правил.
 */
export function ProfileForm() {
  const toast = useToastStore((s) => s.push)
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: defaultProfileValues,
  })

  const [emailUpdates, language, themePreference] = watch([
    'emailUpdates',
    'language',
    'themePreference',
  ])

  const onSubmit = async (values: ProfileFormValues) => {
    // Имитация запроса к API
    await new Promise((r) => setTimeout(r, 900))
    toast({ title: 'Сохранено', description: 'Настройки профиля обновлены.', variant: 'success' })
    reset(values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Отображаемое имя"
          htmlFor="displayName"
          required
          error={errors.displayName?.message}
        >
          <Input
            id="displayName"
            placeholder="Иван Петров"
            aria-invalid={!!errors.displayName}
            {...register('displayName')}
          />
        </Field>

        <Field label="Email" htmlFor="email" required error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>
      </div>

      <Field
        label="О себе"
        htmlFor="bio"
        hint={`${(watch('bio') ?? '').length}/200`}
        error={errors.bio?.message}
      >
        <Textarea
          id="bio"
          rows={4}
          placeholder="Расскажите о себе"
          aria-invalid={!!errors.bio}
          {...register('bio')}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Язык интерфейса" htmlFor="language" required error={errors.language?.message}>
          <Select
            value={language}
            onValueChange={(v) => setValue('language', v as ProfileFormValues['language'])}
          >
            <SelectTrigger id="language" className="w-full">
              {languageOptions.find((o) => o.value === language)?.label ?? 'Выберите'}
            </SelectTrigger>
            <SelectContent>
              {languageOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field
          label="Тема по умолчанию"
          htmlFor="themePreference"
          required
          error={errors.themePreference?.message}
        >
          <Select
            value={themePreference}
            onValueChange={(v) =>
              setValue('themePreference', v as ProfileFormValues['themePreference'])
            }
          >
            <SelectTrigger id="themePreference" className="w-full">
              {themePreferenceOptions.find((o) => o.value === themePreference)?.label ?? 'Выберите'}
            </SelectTrigger>
            <SelectContent>
              {themePreferenceOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/40 p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="emailUpdates">Email-уведомления</Label>
            <p className="text-xs text-muted-foreground">Новости продукта и обновления</p>
          </div>
          <Switch
            id="emailUpdates"
            checked={emailUpdates}
            onCheckedChange={(v) => setValue('emailUpdates', v)}
          />
        </div>
        <DividerRow />
        <div className="flex items-center gap-3">
          <Checkbox
            id="marketing"
            checked={watch('marketing')}
            onCheckedChange={(v) => setValue('marketing', v === true)}
          />
          <div className="space-y-0.5">
            <Label htmlFor="marketing">Маркетинговые рассылки</Label>
            <p className="text-xs text-muted-foreground">Иногда присылаем скидки и материалы</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => reset(defaultProfileValues)}
          disabled={!isDirty}
        >
          Сбросить
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? 'Сохранение…' : 'Сохранить изменения'}
        </Button>
      </div>
    </form>
  )
}

function DividerRow() {
  return <div role="separator" className="h-px w-full bg-border/60" aria-hidden />
}
