package fr.iban.lands.menu;

import net.artisanmc.modules.api.template.TemplateDeclaration;
import org.junit.jupiter.api.Test;
import org.yaml.snakeyaml.Yaml;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The texts of the menus and dialogs the module ships, kept in its lang files under {@code lands.}. */
class ShippedTextsTest {

    private static final List<String> LANGUAGES = List.of("en", "fr", "es", "pt", "de", "ru", "pl", "zh");
    private static final Pattern KEY = Pattern.compile("\\{i18n:([^}\"]+)}");

    @Test
    void everyShippedTextIsWrittenInEachLanguage() throws Exception {
        Set<String> keys = shippedKeys();
        assertFalse(keys.isEmpty());
        for (String lang : LANGUAGES) {
            Map<String, Object> file = langFile(lang);
            List<String> missing = new ArrayList<>();
            for (String key : keys) if (!(valueAt(file, key) instanceof String)) missing.add(key);
            assertEquals(List.of(), missing, lang);
        }
    }

    @Test
    void aNewServersProjectReceivesTheTextsItsMenusName() {
        TemplateDeclaration template = LandsModule.systemFiles();
        for (String lang : LANGUAGES) {
            Map<String, Object> received = new Yaml().load(new String(template.getFile("lang/" + lang + ".yml"), StandardCharsets.UTF_8));
            for (String key : shippedKeys()) assertTrue(valueAt(received, key) instanceof String, lang + " " + key);
        }
    }

    @Test
    void theShippedTextsAreTheModulesOwnKeys() {
        for (String key : shippedKeys()) assertTrue(key.startsWith("lands."), key);
    }

    private static Set<String> shippedKeys() {
        TemplateDeclaration files = LandsModule.systemFiles();
        Set<String> keys = new TreeSet<>();
        for (String path : LandsModule.SYSTEM_FILES) {
            Matcher m = KEY.matcher(new String(files.getFile(path), StandardCharsets.UTF_8));
            while (m.find()) keys.add(m.group(1).trim());
        }
        return keys;
    }

    private static Object valueAt(Map<String, Object> root, String key) {
        Object node = root;
        for (String segment : key.split("\\.")) {
            if (!(node instanceof Map<?, ?> map)) return null;
            node = map.get(segment);
        }
        return node;
    }

    private static Map<String, Object> langFile(String lang) throws Exception {
        try (InputStream in = ShippedTextsTest.class.getResourceAsStream("/lang/" + lang + ".yml")) {
            assertNotNull(in, lang);
            return new Yaml().load(in);
        }
    }
}
