use crate::home::named;
use axum::response::Response;
use surface::{Ask, Document, Form, model};

model! {
    pub struct Controls { pub speed: String, pub easing: String, pub stagger: u32, pub turn: u32, pub missing: u32, pub take: u32, pub operation: String }
    pub struct Row { pub id: String, pub name: String, pub detail: String }
    pub struct Gallery { pub controls: Controls, pub rows: Vec<Row>, pub source: String, pub scene: String }
}

pub async fn open(ask: Ask) -> Response {
    show(
        ask,
        Controls { speed: "normal".into(), easing: "theme".into(), stagger: 80, turn: 0, missing: 0, take: 0, operation: String::new() },
    )
}

pub async fn change(ask: Ask, Form(mut c): Form<Controls>) -> Response {
    if !matches!(c.speed.as_str(), "fast" | "normal" | "slow") {
        c.speed = "normal".into();
    }
    if !matches!(c.easing.as_str(), "theme" | "linear" | "ease-in-out" | "ease-out") {
        c.easing = "theme".into();
    }
    c.stagger = c.stagger.min(300);
    c.turn %= 3;
    match c.operation.as_str() {
        "rotate" if c.missing != 0 => c.turn = if c.turn == 0 { 2 } else { 0 },
        "rotate" => c.turn = (c.turn + 1) % 3,
        "toggle" => c.missing = u32::from(c.missing == 0),
        _ => c.take = u32::from(c.take == 0),
    }
    show(ask, c)
}

fn show(ask: Ask, controls: Controls) -> Response {
    let mut rows: Vec<_> = [("01", "Tin steamboat", "Metal"), ("02", "Sampler", "Textile"), ("03", "Paper theatre", "Paper")]
        .into_iter()
        .map(|(id, name, detail)| Row { id: id.into(), name: name.into(), detail: detail.into() })
        .collect();
    rows.rotate_left(controls.turn as usize);
    if controls.missing != 0 {
        rows.retain(|r| r.id != "02");
    }
    let source = format!(
        r#"<Motion enter="rise" exit="fade"
        speed="{}" easing="{}" stagger="{{{}}}">
  <div each="row in rows" data-key="{{row.id}}">
    {{row.name}}
  </div>
</Motion>"#,
        controls.speed, controls.easing, controls.stagger
    );
    let scene = "<h1><Scene>{name}</Scene></h1>".into();
    let page = ask.view("gallery", &Gallery { controls, rows, source, scene });
    ask.page(
        &[("main", page)],
        Document { shared: false, ..named("Motion", "Try entrances, exits and changes of position in a server-rendered list.") },
    )
}
