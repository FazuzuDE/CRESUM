export default {
  'home.density': 'Kartenabstand',
  'home.densityRegular': 'Standard',
  'home.densityCompact': 'Kompakt',
  'home.today': 'Heute',
  'home.noAvailable': 'Keine Vorlagen mit verfügbaren Übungen',
  'home.noTemplates': 'Keine Trainingsvorlagen verfügbar',
  'home.editTemplate':
    'Bearbeite eine Vorlage im Profil, um verfügbare Übungen auszuwählen.',
  'home.createTemplate': 'Erstelle eine Vorlage im Profil, um loszulegen.',
  'home.resume': '{{name}} fortsetzen',
  'home.startNamed': '{{name}} starten',
  'home.inProgress': 'Läuft gerade',
  'home.quickStart': 'Schnellstart',
  'home.active': 'Aktives Training',
  'home.saved': 'Gespeichertes Training',
  'home.ready': 'Dein Training ist bereit zum Fortsetzen.',
  'home.planned': {
    one: '{{count, number}} geplanter Satz',
    other: '{{count, number}} geplante Sätze',
  },
  'home.exercises': {
    one: '{{count, number}} Übung',
    other: '{{count, number}} Übungen',
  },
  'home.availability':
    '{{available, number}} verfügbar · {{unavailable, number}} nicht verfügbar',
  'home.fourWeeks': 'Letzte 4 Wochen',
  'home.completed': {
    one: '{{count, number}} abgeschlossenes Training',
    other: '{{count, number}} abgeschlossene Trainings',
  },
  'home.local': ' · lokal gespeichert',
  'home.totalVolume': 'Gesamtvolumen',
  'home.tonnes': '{{value}} t',
  'home.kilograms': '{{value}} {{weightUnit}}',
  'home.week': 'Deine Woche',
  'home.workouts': {
    one: '{{count, number}} Training',
    other: '{{count, number}} Trainings',
  },
  'home.month': 'Monat',
  'home.openCalendar': 'Monatskalender öffnen',
  'home.day': '{{date}}: {{completed}}',
  'home.dayToday': '{{date}}: {{completed}}, heute',
  'home.last': 'LETZTES TRAINING',
  'home.volume': '{{value}} {{weightUnit}} Volumen',
  'home.empty':
    'Noch keine abgeschlossenen Trainings. Schließe ein Training ab, um es hier zu sehen.',
  'home.templates': 'Trainingsvorlagen',
  'home.moreTemplates': 'Weitere Vorlagen',
  'home.finishFirst':
    'Beende dein aktuelles Training, um ein neues zu starten.',
  'home.finishHint':
    'Beende dein aktuelles Training, bevor du ein neues startest.',
  'home.start': 'Starten',
  'home.welcomeNamed': 'Willkommen zurück, {{name}}!',
  'home.welcomeBack': 'Willkommen zurück',
  'home.welcome': 'Willkommen',
  'home.greeting': 'Ein guter Tag für Fortschritte.',
  'home.openProfile': 'Profil öffnen',
  'home.customize': 'Startseite anpassen',
  'home.loadError':
    'Die Anordnung konnte nicht geladen werden. Die Standardblöcke werden angezeigt; deine Trainings bleiben verfügbar.',
  'home.retry': 'Anordnung erneut laden',
  'home.reset': 'Anordnung zurücksetzen',
  'home.saveError':
    'Die Anordnung konnte nicht gespeichert werden. Versuche es erneut.',
  'home.editHint':
    'Halte Blöcke gedrückt und verschiebe sie. Wähle Fertig zum Speichern.',
  'home.cancel': 'Abbrechen',
  'home.saving': 'Anordnung wird gespeichert…',
  'home.done': 'Fertig',
  'home.order': 'Reihenfolge & Sichtbarkeit',
  'home.saveDraftError':
    'Die Anordnung konnte nicht gespeichert werden. Wähle erneut Fertig oder Abbrechen.',
  'home.editorIntro':
    'Wähle die sichtbaren Blöcke und ihre Reihenfolge. Die Trainingsaktion bleibt sichtbar.',
  'home.widget.week': 'Deine Woche',
  'home.widget.primary': 'Training starten / fortsetzen',
  'home.widget.summary': 'Trainingsübersicht',
  'home.widget.latest': 'Letztes Training',
  'home.widget.templates': 'Weitere Trainings',
  'home.moveUp': '{{label}} nach oben verschieben',
  'home.moveDown': '{{label}} nach unten verschieben',
  'home.always': 'Immer sichtbar',
  'home.shown': 'Sichtbar',
  'home.hidden': 'Ausgeblendet',
  'home.show': 'Anzeigen: {{label}}',
  'home.storage':
    'Wird auf diesem Gerät gespeichert. Einige Blöcke erscheinen nur, wenn Daten vorhanden sind. Die Anordnung bleibt beim Zurücksetzen der Trainingsdaten erhalten und ist nicht in Sicherungsdateien oder der Cloud-Synchronisierung enthalten.',
  'home.editorError':
    'Die Anordnung konnte nicht gespeichert werden. Versuche es erneut oder brich ab.',
  'home.saveLayout': 'Anordnung speichern',
  'home.restoreOrder': 'Standardreihenfolge wiederherstellen',
  'home.editAnnounce':
    'Startseite wird bearbeitet. Verschiebe Blöcke und wähle dann Fertig oder Abbrechen.',
  'home.moved':
    'Block auf Position {{index, number}} von {{total, number}} verschoben.',
  'home.position':
    '{{label}}, Position {{index, number}} von {{total, number}}',
  'home.dragHint':
    'Zum Umordnen gedrückt halten und ziehen. Schaltflächen findest du unter Reihenfolge & Sichtbarkeit.',
  'calendar.title': 'Kalender',
  'calendar.close': 'Kalender schließen',
  'calendar.empty': 'Keine abgeschlossenen Trainings an diesem Datum.',
  'calendar.session': '{{time}} · {{volume}}',
  'calendar.previous': 'Vorheriger Monat',
  'calendar.next': 'Nächster Monat',
  'calendar.legend': 'Blau markierte Tage · abgeschlossene Trainings',
} as const;
