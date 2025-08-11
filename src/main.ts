// Задание - Добавить смену городов по выбранной стране, порядок выполнения,
// 1. Повесить обработчик событий на изменение select со страной
// 2. Перезаписывать innerHTML и вставлять туда строку с версткой с другими городами по выбранной стране

interface CountryData {
  value: string;
  label: string;
  country: string;
}

interface TableItem {
  city: string;
  country: string;
  date?: string;
}

type InsertOneTrFn<T extends {}> = (table: HTMLTableElement, item: T) => void;

/**
 * @version 2024-12-18T16:30:00.000Z
 */
(function () {
  const CLEAR_MSG = 'Вы уверены что хотите очистить таблицу?';
  const CITY_SELECT_INITIAL = '<option value="">-- Выберите город --</option>';
  const LS_DATA_KEY = 'AddedCitiesAndCountryData';

  const countriesList = [
    { value: 'russia', label: 'Россия' },
    { value: 'poland', label: 'Польша' },
    { value: 'kazakhstan', label: 'Казахстан' },
    { value: 'georgia', label: 'Грузия' },
  ];

  const citiesList: CountryData[] = [
    { value: 'sankt-petersburg', label: 'Санкт-Петербург', country: 'russia' },
    { value: 'samara', label: 'Самара', country: 'russia' },
    { value: 'perm', label: 'Пермь', country: 'russia' },
    { value: 'novosibirsk', label: 'Новосибирск', country: 'russia' },
    { value: 'omsk', label: 'Омск', country: 'russia' },
    { value: 'ekaterinburg', label: 'Екатеринбург', country: 'russia' },
    { value: 'varshava', label: 'Варшава', country: 'poland' },
    { value: 'krakov', label: 'Краков', country: 'poland' },
    { value: 'lodz', label: 'Лодзь', country: 'poland' },
    { value: 'vroclav', label: 'Вроцлав', country: 'poland' },
    { value: 'astana', label: 'Астана', country: 'kazakhstan' },
    { value: 'almaty', label: 'Алматы', country: 'kazakhstan' },
    { value: 'taraz', label: 'Тараз', country: 'kazakhstan' },
    { value: 'temir', label: 'Темир', country: 'kazakhstan' },
    { value: 'pavlodar', label: 'Павлодар', country: 'kazakhstan' },
  ];

  const citiesByCountryMap = Object.groupBy(citiesList, (it) => it.country);

  const table = document.querySelector<HTMLTableElement>('#table')!;
  const form = document.querySelector<HTMLFormElement>('#form')!;
  const clearBtn = document.querySelector<HTMLButtonElement>('#clear-table')!;
  const countrySelect = document.querySelector<HTMLSelectElement>('#country-select')!;
  const citySelect = document.querySelector<HTMLSelectElement>('#city-select')!;

  // ****************** Utils functions ****************** //

  function getLabelsDataByValue(payload: TableItem): Pick<TableItem, 'country' | 'city'> {
    const country = countriesList.find((it) => it.value === payload.country);
    const city = citiesList.find((it) => it.value === payload.city);

    return {
      country: country?.label || payload.country,
      city: city?.label || payload.city,
    };
  }

  function validatePrevSavedData(data: unknown): TableItem[] {
    if (!Array.isArray(data)) {
      localStorage.removeItem(LS_DATA_KEY);
      return [];
    }

    if (data.length && typeof data?.[0] !== 'object') {
      localStorage.removeItem(LS_DATA_KEY);
      return [];
    }

    return data;
  }

  function extractTableDataFromLocalStorage(): TableItem[] {
    const jsonData = window.localStorage.getItem(LS_DATA_KEY) || '[]';
    const prevItems = JSON.parse(jsonData) as unknown;

    return validatePrevSavedData(prevItems);
  }

  function getPrettyDate(dateIso: string | undefined): string {
    return dateIso ? new Date(dateIso).toLocaleDateString() : '---';
  }

  // ****************** Procedures ****************** //

  function insertTrInTable_VariantHard(table: HTMLTableElement, payload: TableItem) {
    // У элемента form нет свойства "element"
    // let city = form.element.city.value

    const tbody = table.querySelector('tbody');
    if (!tbody) return;

    const appendCreatedTrInTd = (tr: HTMLTableRowElement, innerText: string) => {
      const td = document.createElement('td');
      td.innerText = innerText;
      tr.append(td);
    };

    const tr = document.createElement('tr');
    const labels = getLabelsDataByValue(payload);
    const length = table.querySelectorAll('tbody tr').length;

    const cells: string[] = [String(length + 1), ...Object.values(labels), getPrettyDate(payload?.date)];

    for (const value of cells) {
      appendCreatedTrInTd(tr, value);
    }

    tbody?.append(tr);
  }

  function insertTrInTable_VariantEase(table: HTMLTableElement, payload: TableItem) {
    const tbody = table.querySelector('tbody');
    if (!tbody) return;

    const labels = getLabelsDataByValue(payload);
    const length = table.querySelectorAll('tbody tr').length;
    const date = payload?.date ? getPrettyDate(payload.date) : '---';

    tbody.innerHTML += `<tr>
      <td>${length + 1}</td>
      <td>${labels.country}</td>
      <td>${labels.city}</td>
      <td>${date}</td>
    </tr>`;
  }

  function insertManyTrInTableViaHelper<T extends {}>(
    table: HTMLTableElement,
    array: T[],
    insertOneTrFn: InsertOneTrFn<T>
  ) {
    if (typeof insertOneTrFn !== 'function') {
      throw new TypeError('Аргумент insertOneFn должен быть типа "Function"');
    }

    for (const item of array) {
      insertOneTrFn(table, item);
    }
  }

  function saveTableDataInLocalStorage(object: TableItem): void {
    // Этап 1 - Извлечь то что сейчас в памяти
    const validatedData = extractTableDataFromLocalStorage();

    // Этап 2 - Добавить новый объект в текущие сохраненные данные
    // Способ 1 - старый способ, через Array.prototype.concat()
    // const newArray = prevItems.concat(object)
    // Способ 2 - новый способ, через оператор spread
    const newArray: TableItem[] = [...validatedData, object];

    // Этап 3 - Перезаписать память новыми дынными
    window.localStorage.setItem(LS_DATA_KEY, JSON.stringify(newArray));
  }

  function replaceCitySelectOptions(value: string) {
    if (!value) return;

    if (!Object.hasOwn(citiesByCountryMap, value)) {
      citySelect.innerHTML = CITY_SELECT_INITIAL;
      return;
    }

    const cities = citiesByCountryMap[value]!;
    let resultHtml = CITY_SELECT_INITIAL;

    for (const { value, label } of cities) {
      resultHtml += `<option value="${value}">${label}</option>`;
    }

    citySelect.innerHTML = resultHtml;
    citySelect.value = '';
  }

  // ****************** Event Handlers ****************** //

  /*
   * Задача 1.0 - Выяснить почему не работает и доделать изначальный замысел +
   * Задача 1.1 - Повесить событие submit на форму +
   * Задача 1.2 - Извлечь данные формы каким либо способом +
   * Задача 1.3 - Вставить верстку/элементы в таблицу с нужными данными +
   * Задача 2.0 - Сохранять данные в localStorage +
   * Задача 3.0 - Менять опции в поле с городами в зависимости от того что выбрано в стране +
   */
  function onSubmitFormHandler(this: HTMLFormElement, e: SubmitEvent) {
    // Отменить действие по умолчанию
    e.preventDefault();

    const formData = new FormData(this);

    const object: TableItem = {
      country: String(formData.get('country') ?? ''),
      city: String(formData.get('city') ?? ''),
      date: String(formData.get('date') ?? ''),
    };

    // insertTrInTabletVariantOne(table, object)
    insertTrInTable_VariantHard(table, object);
    saveTableDataInLocalStorage(object);

    // Сброс полей формы
    this.reset();
  }

  function onClearTableDataHandler() {
    if (!window.confirm(CLEAR_MSG)) return;

    table.querySelector('tbody')!.innerHTML = '';
    window.localStorage.removeItem(LS_DATA_KEY);
  }

  function onWindowLoadInsertSavedDataInTable() {
    const data = extractTableDataFromLocalStorage();
    insertManyTrInTableViaHelper(table, data, insertTrInTable_VariantEase);
  }

  function onReplaceCitiesDataHandler(this: HTMLSelectElement) {
    if (this?.value) replaceCitySelectOptions(this.value);
  }

  // ****************** Events ****************** //

  form?.addEventListener('submit', onSubmitFormHandler);
  clearBtn?.addEventListener('click', onClearTableDataHandler);
  countrySelect?.addEventListener('change', onReplaceCitiesDataHandler);

  window.addEventListener('load', () => {
    onWindowLoadInsertSavedDataInTable();
    replaceCitySelectOptions(countrySelect.value);
  });
})();
