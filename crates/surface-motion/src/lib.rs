#![deny(unreachable_pub)]

use surface::Library;

pub const MOTION: Library = Library { name: "motion", at: concat!(env!("CARGO_MANIFEST_DIR"), "/motion") };
