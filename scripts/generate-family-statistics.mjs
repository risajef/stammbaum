import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { parse } from 'yaml'
import { parsePartialDate } from '../src/domain/life-date.ts'
import { buildStatistics, generateStatisticsHtml } from '../src/statistics/report.mjs'

export { buildStatistics, generateStatisticsHtml }

const usage = [
  'Verwendung: node scripts/generate-family-statistics.mjs <stammbaum.yaml>',
  '  [--output familien-statistik.html] [--as-of YYYY-MM-DD]',
].join('\n')

const parseCliArguments = (args) => {
  let inputFile = null
  let outputFile = 'familien-statistik.html'
  let asOf = null

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index]
    if (argument === '--output') {
      outputFile = args[index + 1]
      index += 1
    } else if (argument === '--as-of') {
      asOf = args[index + 1]
      index += 1
    } else if (argument.startsWith('-')) {
      throw new Error(`Unbekannte Option: ${argument}`)
    } else if (!inputFile) {
      inputFile = argument
    } else {
      throw new Error(`Unerwartetes Argument: ${argument}`)
    }
  }

  if (!inputFile) throw new Error(usage)
  if (outputFile === undefined || outputFile.startsWith('-')) throw new Error('Nach --output muss ein Dateiname folgen.')
  if (asOf !== null && !parsePartialDate(asOf)) throw new Error('Nach --as-of muss ein Datum im Format YYYY-MM-DD stehen.')

  return { inputFile, outputFile, asOf }
}

const main = async () => {
  try {
    const { inputFile, outputFile, asOf } = parseCliArguments(process.argv.slice(2))
    const source = await readFile(path.resolve(inputFile), 'utf8')
    const statistics = buildStatistics(parse(source), { asOf })
    const html = generateStatisticsHtml(statistics)
    const outputPath = path.resolve(outputFile)
    await writeFile(outputPath, html, 'utf8')
    console.log(`Familienstatistik erstellt: ${outputPath}`)
  } catch (error) {
    console.error(`Fehler: ${error instanceof Error ? error.message : String(error)}`)
    console.error(usage)
    process.exitCode = 1
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main()
}
