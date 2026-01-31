import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export async function signUp(email, password, nickname) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password
  })

  if (error) {
    return { data, error }
  }

  // Check if email confirmation is required (user exists but not confirmed)
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return {
      data,
      error: {
        message: '该邮箱已注册但未验证。请检查邮箱中的验证链接，或联系管理员在 Supabase 控制台禁用邮箱验证。'
      }
    }
  }

  // Check if email confirmation is pending
  if (data.user && !data.session) {
    return {
      data,
      error: {
        message: '注册成功！请检查邮箱完成验证后再登录。如果没有收到邮件，请联系管理员在 Supabase 控制台禁用邮箱验证。'
      }
    }
  }

  if (data.user) {
    // Create profile
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      nickname: nickname || email.split('@')[0],
      avatar_emoji: '💩'
    })

    if (profileError) {
      console.error('Profile creation error:', profileError)
      // Don't fail registration if profile creation fails
      // The profile can be created later or manually
    }
  }

  return { data, error }
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    // Provide more helpful error messages
    if (error.message === 'Invalid login credentials') {
      return {
        data,
        error: { message: '邮箱或密码错误。如果刚注册，请先验证邮箱。' }
      }
    }
    if (error.message === 'Email not confirmed') {
      return {
        data,
        error: { message: '邮箱未验证。请检查邮箱中的验证链接，或联系管理员禁用邮箱验证。' }
      }
    }
  }

  return { data, error }
}

export async function signOut() {
  return await supabase.auth.signOut()
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return { data, error }
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  return { data, error }
}

// Poop records
export async function recordPoop(userId, shape, duration, satisfaction, note = '') {
  const { data, error } = await supabase
    .from('poop_records')
    .insert({
      user_id: userId,
      shape,
      duration,
      satisfaction,
      note
    })
    .select()
    .single()
  return { data, error }
}

export async function getPoopHistory(userId, limit = 50) {
  const { data, error } = await supabase
    .from('poop_records')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

export async function getPoopStats(userId) {
  const { data, error } = await supabase
    .from('poop_records')
    .select('*')
    .eq('user_id', userId)

  if (error || !data) return { data: null, error }

  const stats = {
    total: data.length,
    avgSatisfaction: data.length > 0
      ? (data.reduce((sum, r) => sum + r.satisfaction, 0) / data.length).toFixed(1)
      : 0,
    thisWeek: data.filter(r => {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return new Date(r.created_at) > weekAgo
    }).length,
    shapes: {}
  }

  data.forEach(r => {
    stats.shapes[r.shape] = (stats.shapes[r.shape] || 0) + 1
  })

  return { data: stats, error: null }
}

// Leaderboard
export async function getLeaderboard(groupId = null, period = 'week') {
  let startDate = new Date()
  if (period === 'week') {
    startDate.setDate(startDate.getDate() - 7)
  } else if (period === 'month') {
    startDate.setMonth(startDate.getMonth() - 1)
  } else {
    startDate = new Date(0) // All time
  }

  let query = supabase
    .from('poop_records')
    .select(`
      user_id,
      created_at,
      profiles!inner(nickname, avatar_emoji, group_id)
    `)
    .gte('created_at', startDate.toISOString())

  if (groupId) {
    query = query.eq('profiles.group_id', groupId)
  }

  const { data, error } = await query

  if (error || !data) return { data: [], error }

  // Count by user
  const userCounts = {}
  data.forEach(record => {
    const uid = record.user_id
    if (!userCounts[uid]) {
      userCounts[uid] = {
        user_id: uid,
        nickname: record.profiles.nickname,
        avatar_emoji: record.profiles.avatar_emoji,
        count: 0,
        earlyBird: 0,
        nightOwl: 0,
        flash: 0
      }
    }
    userCounts[uid].count++

    const hour = new Date(record.created_at).getHours()
    if (hour >= 5 && hour < 8) userCounts[uid].earlyBird++
    if (hour >= 23 || hour < 5) userCounts[uid].nightOwl++
  })

  const leaderboard = Object.values(userCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  return { data: leaderboard, error: null }
}

// Groups
export async function createGroup(name) {
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase()
  const { data, error } = await supabase
    .from('groups')
    .insert({ name, invite_code: inviteCode })
    .select()
    .single()
  return { data, error }
}

export async function joinGroup(userId, inviteCode) {
  const { data: group, error: groupError } = await supabase
    .from('groups')
    .select('id')
    .eq('invite_code', inviteCode.toUpperCase())
    .single()

  if (groupError || !group) {
    return { data: null, error: { message: '邀请码无效' } }
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ group_id: group.id })
    .eq('id', userId)
    .select()
    .single()

  return { data, error }
}

export async function getGroupInfo(groupId) {
  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .eq('id', groupId)
    .single()
  return { data, error }
}

// Achievements
export async function checkAndUnlockAchievements(userId) {
  const { data: records } = await getPoopHistory(userId, 1000)
  const { data: existing } = await supabase
    .from('achievements')
    .select('achievement_type')
    .eq('user_id', userId)

  const existingTypes = new Set((existing || []).map(a => a.achievement_type))
  const newAchievements = []

  const achievements = [
    { type: 'first_poop', name: '初屎者', condition: () => records?.length >= 1 },
    { type: 'ten_poops', name: '十屎俱乐部', condition: () => records?.length >= 10 },
    { type: 'hundred_poops', name: '百屎老人', condition: () => records?.length >= 100 },
    { type: 'early_bird', name: '早起屎虫', condition: () => {
      return records?.some(r => {
        const hour = new Date(r.created_at).getHours()
        return hour >= 5 && hour < 7
      })
    }},
    { type: 'night_owl', name: '夜猫屎', condition: () => {
      return records?.some(r => {
        const hour = new Date(r.created_at).getHours()
        return hour >= 0 && hour < 4
      })
    }},
    { type: 'week_streak', name: '周周有屎', condition: () => records?.length >= 7 },
    { type: 'perfect_satisfaction', name: '完美一屎', condition: () => {
      return records?.some(r => r.satisfaction === 5)
    }}
  ]

  for (const achievement of achievements) {
    if (!existingTypes.has(achievement.type) && achievement.condition()) {
      const { data } = await supabase
        .from('achievements')
        .insert({
          user_id: userId,
          achievement_type: achievement.type
        })
        .select()
        .single()

      if (data) {
        newAchievements.push({ ...data, name: achievement.name })
      }
    }
  }

  return newAchievements
}

export async function getUserAchievements(userId) {
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false })

  const achievementNames = {
    first_poop: '初屎者',
    ten_poops: '十屎俱乐部',
    hundred_poops: '百屎老人',
    early_bird: '早起屎虫',
    night_owl: '夜猫屎',
    week_streak: '周周有屎',
    perfect_satisfaction: '完美一屎'
  }

  const enriched = (data || []).map(a => ({
    ...a,
    name: achievementNames[a.achievement_type] || a.achievement_type
  }))

  return { data: enriched, error }
}
