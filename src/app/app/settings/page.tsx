'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Bell, Users, Save, LogOut, Globe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/lib/store';
import { useI18n, type Language } from '@/lib/i18n';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { PageWrapper } from '@/components/ui/motion';

export default function SettingsPage() {
  const router = useRouter();
  const { user, updateUser } = useApp();
  const { t, language, setLanguage } = useI18n();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [notifications, setNotifications] = useState({
    email: true,
    weekly: true,
    errors: true,
    marketing: false,
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUser(formData);
      toast.success(t('settingsSaved'));
    } catch {
      toast.error('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    toast.success(lang === 'ru' ? 'Язык изменён на русский' : 'Language changed to English');
  };

  return (
    <PageWrapper className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t('settings')}</h1>
        <p className="text-muted-foreground">{t('manageAccountPrefs')}</p>
      </div>

      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account" className="gap-2">
            <User className="h-4 w-4" />
            {t('account')}
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            {t('notifications')}
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-2">
            <Users className="h-4 w-4" />
            {t('team')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="mt-6 space-y-6">
          {/* Language */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  {t('language')}
                </CardTitle>
                <CardDescription>{t('selectLanguage')}</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={language} onValueChange={(v: Language) => handleLanguageChange(v)}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ru">
                      <span className="flex items-center gap-2">
                        🇷🇺 {t('russian')}
                      </span>
                    </SelectItem>
                    <SelectItem value="en">
                      <span className="flex items-center gap-2">
                        🇬🇧 {t('english')}
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>

          {/* Profile */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('profile')}</CardTitle>
                <CardDescription>{t('yourPersonalInfo')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarFallback className="text-2xl bg-foreground text-background">
                      {formData.name.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <Button variant="outline" size="sm">{t('changeAvatar')}</Button>
                    <p className="text-xs text-muted-foreground mt-1">{t('maxFileSize')}</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t('fullName')}</Label>
                    <Input
                      value={formData.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t('email')}</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button onClick={handleSave} disabled={isSaving}>
                      <Save className="h-4 w-4 mr-2" />
                      {isSaving ? t('loading') : t('save')}
                    </Button>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Password */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('password')}</CardTitle>
                <CardDescription>{t('changePassword')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('currentPassword')}</Label>
                  <Input type="password" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t('newPassword')}</Label>
                    <Input type="password" />
                  </div>
                  <div className="space-y-2">
                    <Label>{t('confirmPassword')}</Label>
                    <Input type="password" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button variant="outline">{t('updatePassword')}</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Danger Zone */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="border-red-500/50">
              <CardHeader>
                <CardTitle className="text-red-500">{t('dangerZone')}</CardTitle>
                <CardDescription>{t('irreversibleActions')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('signOut')}</p>
                    <p className="text-sm text-muted-foreground">{t('signOutOfAccount')}</p>
                  </div>
                  <Button variant="outline" onClick={() => router.push('/auth/sign-in')}>
                    <LogOut className="h-4 w-4 mr-2" />
                    {t('signOut')}
                  </Button>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('deleteAccount')}</p>
                    <p className="text-sm text-muted-foreground">{t('permanentlyDelete')}</p>
                  </div>
                  <Button variant="destructive">{t('delete')}</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('notificationPrefs')}</CardTitle>
                <CardDescription>{t('chooseNotifications')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('emailNotifications')}</p>
                    <p className="text-sm text-muted-foreground">{t('receiveViaEmail')}</p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked: boolean) => setNotifications({ ...notifications, email: checked })}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('weeklyDigest')}</p>
                    <p className="text-sm text-muted-foreground">{t('getWeeklySummary')}</p>
                  </div>
                  <Switch
                    checked={notifications.weekly}
                    onCheckedChange={(checked: boolean) => setNotifications({ ...notifications, weekly: checked })}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('errorAlerts')}</p>
                    <p className="text-sm text-muted-foreground">{t('notifyOnErrors')}</p>
                  </div>
                  <Switch
                    checked={notifications.errors}
                    onCheckedChange={(checked: boolean) => setNotifications({ ...notifications, errors: checked })}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('marketingEmails')}</p>
                    <p className="text-sm text-muted-foreground">{t('tipsAndFeatures')}</p>
                  </div>
                  <Switch
                    checked={notifications.marketing}
                    onCheckedChange={(checked: boolean) => setNotifications({ ...notifications, marketing: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('teamMembers')}</CardTitle>
                <CardDescription>{t('inviteAndManage')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-medium">{t('teamComingSoon')}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t('upgradeForTeam')}
                  </p>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="inline-block">
                    <Button className="mt-4" onClick={() => router.push('/app/billing')}>
                      {t('upgradePlan')}
                    </Button>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
