import { existsSync, copySync, ensureDirSync } from 'fs-extra'
import path from 'path'

// 1) Locate your project root (two levels up from this file)
const projectRoot = path.resolve(__dirname, '../..')

// 2) Where your last report lives
const lastReportHistory = path.join(projectRoot, 'allure-report', 'history')

// 3) Where your new results arrive
const resultsHistory = path.join(
  projectRoot,
  'cypress',
  'reports',
  'allure-results',
  'history'
)

if (existsSync(lastReportHistory)) {
  // ensure the target folder exists
  ensureDirSync(resultsHistory)
  // copy everything from lastReport/history → cypress/.../allure-results/history
  copySync(lastReportHistory, resultsHistory, { overwrite: true })
  console.log('✅ Merged previous Allure history into allure-results/history')
} else {
  console.log('ℹ️  No previous Allure history found—skipping merge')
}
