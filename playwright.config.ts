import { defineConfig } from '@playwright/test'
export default defineConfig({
 fullyParallel:true,testDir:'tests',testMatch:'**/*.spec.ts',timeout:60000,expect:{timeout:4000},
 use:{baseURL:'http://127.0.0.1:4173',screenshot:'only-on-failure'},
 webServer:{command:'npm run preview -- --host 127.0.0.1',url:'http://127.0.0.1:4173',reuseExistingServer:true}
})
