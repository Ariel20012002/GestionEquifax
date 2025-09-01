export const secretKey: string = 'MTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTI=';
import * as CryptoJS from 'crypto-js';

import { EditUsuarioI, LoginI } from '../Modelos/login.interface';

import {
    CalificacionI,
    CantonI,
    CorreoI,
    DiasLaboralesI,
    DireccionI,
    EstadoI,
    EstadoSeguimientoI,
    ExpCalificacionI,
    GestorI,
    GestionLlamadasI,
    Producto_ServicioI,
    Plan_ServicioI,
    MenuI,
    PaisI,
    ParroquiaI,
    PersonaI,
    Persona_Gestor_ServicioI,
    ProvinciaI,
    ServicioI,
    RolI,
    TelefonoI,
    Tipo_CorreoI,
    Tipo_DireccionI,
    Tipo_LeadI,
    Tipo_ServicioI,
    Tipo_TelefonoI,
    UsuariosI,
    ContratoI,
    Cliente_ContratoI,
    ArchivoEliminar,
    CabeceraDocumentos,
    InformacionSRII,
    CalificadorI,
    ScoreI,PersonAuxI,GestionLlamadasAuxI,RolEI,RolESI,
    ContratoAuxI,
    Cabercera_DocumentosI,
    Contrato_VendidoI,
    Actividad_ComercialI,
    Tipo_GestionI,
    Medio_ContactadoI,
    cargaMasiva
} from '../Modelos/response.interface';

export class Encriptacion { 
    encriptarAES(
    objeto:
        | EditUsuarioI
        | LoginI
        | CalificacionI
        | CantonI
        | DiasLaboralesI
        | DireccionI
        | EstadoI
        | EstadoSeguimientoI
        | ExpCalificacionI
        | GestorI
        | GestionLlamadasI
        | Plan_ServicioI
        | Producto_ServicioI
        | MenuI
        | PaisI
        | ParroquiaI
        | PersonaI
        | Persona_Gestor_ServicioI
        | ProvinciaI
        | ServicioI
        | RolI
        | TelefonoI
        | Tipo_CorreoI
        | Tipo_DireccionI
        | Tipo_LeadI
        | Tipo_ServicioI
        | Tipo_TelefonoI
        | UsuariosI
        | CorreoI
        | TelefonoI
        | DireccionI
        | Cliente_ContratoI
        | ContratoI
        | ArchivoEliminar
        | CabeceraDocumentos
        | InformacionSRII
        | CalificadorI
        | ScoreI
        |PersonAuxI|GestionLlamadasAuxI
        |RolEI
        |RolESI
        |ContratoAuxI
        |Cabercera_DocumentosI
        |Contrato_VendidoI
        |Actividad_ComercialI
        |Tipo_GestionI
        |Medio_ContactadoI
        |cargaMasiva
    ): string {
        let jsonResponse: string = JSON.stringify(objeto);
        const textoBytes = CryptoJS.enc.Utf8.parse(jsonResponse);
        const claveBytes = CryptoJS.enc.Base64.parse(secretKey);
        let iv: string = '1234567890abcdef';
        const ivBytes = CryptoJS.enc.Utf8.parse(
        iv.padEnd(16, ' ').substring(0, 16)
        ); // Ajusta el IV al tamaño correcto
        const aesOptions = {
        iv: ivBytes,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
        };
        const encrypted = CryptoJS.AES.encrypt(textoBytes, claveBytes, aesOptions);
        return encrypted.toString();
    }

    decrypt(encryptedText: string): string {
        const key = CryptoJS.enc.Base64.parse(secretKey);
        let iv2: string = '1234567890abcdef';
        const iv = CryptoJS.enc.Utf8.parse(iv2);
        const decrypted = CryptoJS.AES.decrypt(encryptedText, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
        });

        return decrypted.toString(CryptoJS.enc.Utf8);
    }

    encryptString(text: string): string {
        // Convierte la clave a un objeto WordArray
        const keyUtf8 = CryptoJS.enc.Utf8.parse('key');
        // Encripta el texto usando AES y la clave
        const encrypted = CryptoJS.AES.encrypt(text, keyUtf8, {
        mode: CryptoJS.mode.ECB, // Modo de cifrado: Electronic Codebook (ECB)
        padding: CryptoJS.pad.Pkcs7 // Relleno: PKCS #7
        });
        // Convierte el texto encriptado a Base64 URL segura
        const base64Encoded = this.base64URLEncode(encrypted.toString());
        return base64Encoded;
    }

    decryptString(encryptedText: string, key: string): string {
        // Decodifica el texto Base64 URL segura
        const encryptedBase64 = this.base64URLDecode(encryptedText);
        // Convierte la clave a un objeto WordArray
        const keyUtf8 = CryptoJS.enc.Utf8.parse(key);
        // Realiza la desencriptación
        const decrypted = CryptoJS.AES.decrypt(encryptedBase64, keyUtf8, {
        mode: CryptoJS.mode.ECB, // Modo de cifrado: Electronic Codebook (ECB)
        padding: CryptoJS.pad.Pkcs7 // Relleno: PKCS #7
        });
        // Convierte el resultado a texto
        const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
        return decryptedText;
    }

    private base64URLEncode(input: string): string {
        return btoa(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    }

    private base64URLDecode(input: string): string {
        const pad = (4 - (input.length % 4)) % 4;
        const base64 = (input + "===".slice(0, pad)).replace(/-/g, '+').replace(/_/g, '/');
        return atob(base64);
    }
}