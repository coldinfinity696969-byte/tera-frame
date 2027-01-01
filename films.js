// id matches assets/{id}.mp4 and assets/covers/{id}.webp.
// Short silent loops live in assets/loops. The 16-shot timeline is in assets/frames. For clips longer than 32s, add 16-column 140x104 sheets in assets/seek.
// Each pair consists of Russian and Kazakh. The first six films form the opening selection.
const portfolio = {
  genres: {
    all: ['Все', 'Барлығы'],
    commercial: ['Реклама', 'Жарнама'],
    food: ['Рестораны', 'Мейрамханалар'],
    events: ['Репортажи', 'Репортаждар'],
    people: ['Интервью', 'Сұхбаттар'],
    wedding: ['Свадьбы', 'Үйлену тойлары']
  },
  featured: ['highlights', 'kokshetau', 'wedding', 'kia', 'aima', 'pro-hinkali', 'concert'],
  highlights: {
    id:'highlights', title:['Избранное','Таңдаулы жұмыстар'], note:['10 работ','10 жұмыс'], info:['Шоурил 2024–2026','Шоурил 2024–2026'],
    seconds:26, cuts:[[0.0, "space"], [1.86667, "kokshetau"], [5.03333, "pro-hinkali"], [6.6, "kia"], [9.7, "aima"], [12.8, "concert"], [15.13333, "question"], [16.63333, "sde"], [18.26667, "wedding"], [19.83333, "kokshetau"], [21.5, "new-vision"], [24.8, "kokshetau"]]
  },
  scenes: [
    {start:24, name:['Сборы','Дайындық']},
    {start:116, name:['Церемония','Неке қию']},
    {start:302, name:['Гости','Қонақтар']},
    {start:504, name:['Танец','Би']}
  ],
  films: [
    {id:'kokshetau', title:'Көкшетау', panels:['storage','field','dusk'], genre:'events', info:['Сбор картофеля в Казахстане','Қазақстанда картоп жинау'], seconds:218},
    {id:'aima', grid:true, title:'Аима', genre:'commercial', info:['Бьюти-ролик','Бьюти-ролик'], seconds:9, pos:'50% 30%'},
    {id:'pro-hinkali', grid:true, title:'Pro.Хинкали', genre:'food', info:['Обзор ресторана','Мейрамханаға шолу'], seconds:98, pos:'50% 56%'},
    {id:'question', short:['КВН. Блиц-интервью','КВН. Блиц-сұхбат'], title:['КВН. Вопросы командам','КВН командаларына сұрақтар'], genre:'people', info:['Блиц-интервью','Блиц-сұхбат'], seconds:35, pos:'50% 32%'},
    {id:'concert', grid:true, title:['Концерт «Голоса»','«Голоса» концерті'], genre:'events', info:['Концертный репортаж','Концерттен репортаж'], seconds:68, pos:'50% 33%'},
    {id:'sde', title:['Свадебный фильм','Үйлену тойы'], genre:'wedding', info:['Монтаж в день свадьбы','Той күні монтаждалған фильм'], seconds:565, wide:true},
    {id:'space', grid:true, title:'GUSSI Космос', genre:'commercial', info:['Рекламный ролик','Жарнамалық ролик'], seconds:11, pos:'50% 43%'},
    {id:'new-vision', title:'NEW VISION 2025', genre:'events', info:['Форум в Астане','Астанадағы форум'], seconds:45},
    {id:'wedding', grid:true, title:['Свадьба Игоря','Игорьдің үйлену тойы'], genre:'wedding', info:['Свадебный ролик','Тойдан бейнеролик'], seconds:88, pos:'50% 38%'},
    {id:'kia', title:'Kia', genre:'commercial', info:['Съёмка в автосалоне','Автосалонда түсірілген ролик'], seconds:24},
    {id:'mixit', title:'MIXIT', genre:'commercial', info:['Реклама косметики','Косметика жарнамасы'], seconds:9, pos:'50% 0%'},
    {id:'ruslan', title:'Руслан Назаретян', genre:'people', info:['Интервью','Сұхбат'], seconds:39, wide:true},
    {id:'city', title:['Макияж на ходу','Жол үстіндегі макияж'], genre:'commercial', info:['Бьюти-ролик','Бьюти-ролик'], seconds:8, pos:'50% 22%'},
    {id:'remi', title:'Remi', genre:'food', info:['Обзор ресторана','Мейрамханаға шолу'], seconds:133},
    {id:'bella', title:'Белла, красное', genre:'food', info:['Обзор ресторана','Мейрамханаға шолу'], seconds:162},
    {id:'burabay', title:'Бурабай. Көктем', genre:'commercial', info:['Гостиничный комплекс','Қонақүй кешені'], seconds:100},
    {id:'beauty', title:['Мастер-класс','Шеберлік сабағы'], genre:'events', info:['Макияж и укладка','Макияж бен шаш үлгісі'], seconds:29},
    {id:'1984', title:['Бар 1984','1984 бары'], genre:'food', info:['Обзор бара','Барға шолу'], seconds:120}
  ]
};
