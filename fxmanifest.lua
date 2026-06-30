fx_version 'cerulean'
game 'gta5'
lua54 'yes'
author 'Luna Community'
description 'Loading screen — Luna Community'
version '2.1.0'

client_script 'client.lua'

files {
  'assets/**',
  'html/*'
}

loadscreen {
  'html/index.html'
}

loadscreen_cursor 'yes'
loadscreen_manual_shutdown 'yes'
