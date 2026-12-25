import { CHAPTERS, price, cooldown } from './campaign.js'
import { icon } from './icons.js'

export function journal(tab, profile, mode, art, button) {
  const maps = tab === 'maps'
  const panels = CHAPTERS.map((c, i) => {
    const open = profile[mode] >= c.first - 1
    const won = profile[mode] >= c.last
    const rank = profile.ranks[i],
      cost = price(rank)
    const portrait = '<img class="portrait" alt="" src="' + art[c.id + 'Boss'] + '">'
    if (maps)
      return (
        '<article class="place">' +
        '<div class="postcard"><img class="scenery" alt="" data-place="' +
        c.id +
        '">' +
        portrait +
        '<span>' +
        (won ? 'Cleared' : open ? 'Open' : 'Locked') +
        '</span></div>' +
        '<h3>' +
        c.name +
        '</h3><small>Waves ' +
        c.first +
        '–' +
        c.last +
        '</small>' +
        '<p>' +
        c.boss +
        '</p>' +
        (open
          ? button('chapter' + i, i ? 'Start at wave ' + c.first : 'Start run', 'big primary')
          : '<div class="lock">Clear wave ' + (c.first - 1) + '</div>') +
        button('practice' + i, 'Practice boss', 'big') +
        '</article>'
      )
    const selected = i === profile.selected
    return (
      '<article class="place powerCard ' +
      (selected ? 'chosen' : '') +
      '">' +
      '<div class="token">' +
      icon(c.icon) +
      '</div><h3>' +
      c.skill +
      '</h3>' +
      '<small>' +
      (rank ? 'Rank ' + rank + ' / 3 · ' + cooldown(rank) + 's cooldown' : 'Locked') +
      '</small>' +
      '<p>' +
      c.description +
      '</p>' +
      (rank
        ? (selected ? '<div class="equipped">Equipped</div>' : button('equip' + i, 'Equip', 'big')) +
          (!cost
            ? '<div class="lock">Max rank</div>'
            : profile.bells >= cost
              ? button('improve' + i, 'Rank up · ' + cost, 'big primary')
              : '<div class="lock">' + (cost - profile.bells) + ' more bells</div>')
        : '<div class="unlockHint">Defeat ' + c.boss + ' in the campaign</div>') +
      '</article>'
    )
  }).join('')
  return (
    '<div class="panel journal"><div class="journalHead">' +
    '<h2 id="heading">' +
    (maps ? 'World map' : 'Boss powers') +
    '</h2>' +
    '<span>' +
    icon('bell') +
    profile.bells +
    ' bells</span></div>' +
    '<div class="journalTabs">' +
    button('maps', 'Map', maps ? 'current' : '') +
    button('powers', 'Powers', maps ? '' : 'current') +
    '</div>' +
    '<div class="chapters">' +
    panels +
    '</div>' +
    '<p class="sub">' +
    (maps
      ? (mode === 'blizzard' ? 'Blizzard' : 'Classic') +
        ' · ' +
        profile[mode] +
        '/10 waves cleared · ' +
        (profile.perfect.toString(2).split('1').length - 1) +
        ' perfect<br>Chapter starts include gear. Practice gives no rewards.'
      : 'Equip one power. Spend bells to recharge it faster.<br>Earn bells for clears, perfect waves and boss wins.') +
    '</p>' +
    button('home', 'Back to title', 'link') +
    '</div>'
  )
}
