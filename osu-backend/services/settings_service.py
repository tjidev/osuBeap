import json
import sqlite3
from typing import Dict, Any, List
from database import get_db_path, init_db
from models import SettingsModel

class SettingsService:
    @staticmethod
    def get_settings() -> SettingsModel:
        init_db()
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT key, value FROM settings")
        rows = cursor.fetchall()
        conn.close()

        settings_dict = SettingsModel().model_dump()
        for row in rows:
            k = row["key"]
            v = row["value"]
            if k in settings_dict:
                # Type cast appropriately
                if isinstance(settings_dict[k], bool):
                    settings_dict[k] = v.lower() in ("true", "1", "yes")
                elif isinstance(settings_dict[k], int):
                    settings_dict[k] = int(v)
                elif isinstance(settings_dict[k], float):
                    settings_dict[k] = float(v)
                else:
                    settings_dict[k] = v

        return SettingsModel(**settings_dict)

    @staticmethod
    def save_settings(new_settings: SettingsModel) -> SettingsModel:
        init_db()
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        data_dict = new_settings.model_dump()
        for k, v in data_dict.items():
            cursor.execute("""
                INSERT OR REPLACE INTO settings (key, value)
                VALUES (?, ?)
            """, (k, str(v)))

        conn.commit()
        conn.close()
        return new_settings
