import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, Validators, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { PersonaICU, clsPersona, cargaMasiva, ServicioI, clsTelefono, clsCorreo, clsAsignacion, clsPersonaTelefonoCorreoSRI, clsLead } from 'src/app/Modelos/response.interface';
import * as XLSX from 'xlsx';
import { ApiService } from 'src/app/service/api.service';
import {
  EMPTY,
  Observable,
  catchError,
  concatMap,
  finalize,
  forkJoin,
  map,
  mergeMap,
  of,
  tap,
  throwError,
} from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-carga',
  templateUrl: './carga.component.html',
  styleUrl: './carga.component.css'
})
export class CargaComponent implements OnInit {
  @ViewChild('archivoInput') archivoInput!: ElementRef;
  constructor(
    private router: Router,
    private api: ApiService,
    private cookeService: CookieService,
    private alerta: Alertas,
    private alertaCarga: Alertas,
    private Fechas: Fechas,
    private elementRef: ElementRef,
    private http: HttpClient

  ) {
  }
  ngOnInit(): void {
    this.TituloPagina = 'Cargar Elementos';
    this.form = new FormGroup({
      title: new FormControl(''),
      archivo: new FormControl(null),
    });
    this.busquedaForm = new FormGroup({
      parametro: new FormControl(),
      opcionBusqueda: new FormControl(),
    });
    this.api
      .GetServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.listaCarteras = tracks['data'];
          console.log(this.listaCarteras)
        }),
        catchError((error) => {
          throw new Error(error);
        })
      )
      .subscribe();
  }
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'cargar';
  }) as ResultadoMenuI;
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  form!: FormGroup;
  archivo: File | null = null;
  TituloPagina: string = '';

  cargando: boolean = false;
  esImagen: boolean = false;
  esPdf: boolean = false;
  urlAbs!: string;
  url!: string;
  esCorrecto: boolean = false;
  ocultar: boolean = false;
  indicesDeHojas: number[] = [];
  listaFiltros: string[] = ['Correcto', 'Incorrectos', 'Filtro', 'Todos'];
  bDownload: boolean = true;
  bVerificar: boolean = false

  /*******************************************************ELEMENTOS************************************************************** */
  /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  tamRow: number = 0;
  banderaMenajeError: boolean = false;
  banderaBusqueda: boolean = false;
  banderaFiltroCartera: boolean = false;
  busquedaForm!: FormGroup;
  listaCarteras!: ServicioI[];
  banderaNotificar: boolean = false;
  /********************************************************* */
  TipoElemento: any[] = [
    { id: 1, name: 'PERSONAS', value: '1' },
    { id: 2, name: 'TELEFONOS', value: '2' },
    { id: 3, name: 'CORREOS', value: '3' },
    { id: 4, name: 'RUC_TELEFONO_CORREO_SRI', value: '4' },
    { id: 5, name: 'ASIGNACIONES', value: '5' },
    { id: 6, name: 'LEAD', value: '6' },
  ];

  TipoElementoOrdenado = this.TipoElemento.slice().sort((a: any, b: any) => a.name.localeCompare(b.name));
  itemFiles = new FormControl('', [Validators.required]);
  hojaFile = new FormControl('', [Validators.required]);
  countRows = new FormControl('', [Validators.required]);
  countColumns = new FormControl('', [Validators.required]);
  filtroCartera = new FormControl('', [Validators.required]);
  filtroMensaje = new FormControl('', [Validators.required]);
  isLoading: boolean = false;
  /************************LISTA que se man a utilzar para el proceso de verificacion de las propiedades de cada entidad********************************* */
  data: any[] = [];
  dataGood: any[] = [];
  dataBad: any[] = [];
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  ListaErroresXRow: any[] = [];
  headers!: any;
  entidad!:
    | clsPersona
    | clsCorreo
    | clsTelefono
    | clsAsignacion
    | clsPersonaTelefonoCorreoSRI
    | clsLead
  LeerArchivo(event: any): void {
    //const file = event.target.files[0];
    const files = (event.target as HTMLInputElement).files;
    this.archivo = files![0];
    this.indicesDeHojas = [];
    this.form.patchValue({ archivo: this.archivo });

    if (this.archivo) {
      const reader = new FileReader();
      if (
        this.archivo.type ===
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ) {
        reader.onload = (e: any) => {
          const workbook = XLSX.read(e.target.result, { type: 'binary' });
          const numeroHojasFile: number = workbook.SheetNames.length;
          for (let i = 0; i < numeroHojasFile; i++) {
            this.indicesDeHojas.push(i);
          }
          if (this.indicesDeHojas.length > 0) {
            this.hojaFile.setValue(this.indicesDeHojas[0].toString());
          }
        };
        reader.readAsBinaryString(this.archivo);
      } else {
        if (
          this.archivo.type === 'application/pdf' ||
          this.archivo.type === 'image/png' ||
          this.archivo.type === 'image/jpg' ||
          this.archivo.type === 'image/jpeg' ||
          this.archivo.type === 'image/webp' ||
          this.archivo.type === 'image/gif'
        ) {
          this.ocultar = false;
          this.getUrl();
        }
      }
    } else {
      this.alerta.ErrorEnLaPeticion('El control del archivo no está presente en el formulario.');
      this.onCleanSelect();
    }
  }
  reiniciarArchivo() {
    // Reiniciar el valor del input de archivo
    //this.archivoInput.nativeElement.value = null;
    this.itemFiles.patchValue('');
    this.hojaFile.patchValue('');
    this.indicesDeHojas = [];
    this.data = [];
    const vacio: any[] = [];
    this.data = vacio;
    //this.archivo=null;
  }

  EncerarComponentes() {
    this.TituloPagina = '';
    this.itemFiles.patchValue('');
    this.cargando = false;
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  FraccionarValores(tipo: number, datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      if (tipo == 0) {
        this.EncerarVariablesPaginacion(0);
        this.ContadorDatos = datos.length;
        this.DatosTemporales = datos;
        this.RangoPaginacion = rango;
        this.FinalPaginacion = rango;
        this.DatosCargaMasiva = datos.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    } else {
      if (tipo == 0) {
        this.DatosCargaMasiva = this.DatosTemporales.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    }
  }

  BtnNext(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
        // this.ListarElementos(2);
      }
      this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
      this.FraccionarValores(0);
    }
  }

  BtnPrevious(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
        // this.ListarElementos(2);
      }

      if (this.InicioPaginacion >= this.RangoPaginacion) {
        this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
        this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
        this.FraccionarValores(0);
      }
    }
  }

  EncerarVariablesPaginacion(tipo: number) {
    if (tipo == 0) {
      this.ContadorDatos = 0;
      this.RangoPaginacion = 0;
      this.InicioPaginacion = 0;
      this.FinalPaginacion = 0;
      this.DatosTemporales = [];
    }
  }
  banderaGuardar: boolean = false;
  CargaMasivaPost!: any[];
  /****Obtener la url que se desea cargar para su previsualizacion */
  getUrl() {
    //const archivoControl = this.form.get('archivo');
    const valorArchivo = this.archivo;
    if (valorArchivo) {
      const lectura = new FileReader();
      lectura.onloadend = () => {
        this.urlAbs = lectura.result as string;
        this.url = this.urlAbs.split(",")[1];
        if (this.urlAbs.includes('image')) {
          this.esImagen = true;
          this.esPdf = false;
        } else {
          this.esImagen = false;
          this.esPdf = true;
        }
      };
      lectura.readAsDataURL(valorArchivo);
    }
  }

  async iniciarEntidad() {
    try {
      this.valorSelecEntidad = this.itemFiles.value;
      if (this.countColumns.value === '' && this.countRows.value === '') {
        this.selectEntidad(this.valorSelecEntidad);
      } else {
        this.selectEntidad(this.valorSelecEntidad);
        await this.onCleanSelect();
      }
    } catch (error) { }
  }

  banderaCartera: boolean = false;
  valorSelecEntidad: any;

  selectEntidad(valor: string) {
    if (valor === '1') {
      this.entidad = new clsPersona();
      this.banderaCartera = true;
    }
    if (valor === '2') {
      this.entidad = new clsTelefono();
      this.banderaCartera = false;
    }
    if (valor === '3') {
      this.entidad = new clsCorreo();
      this.banderaCartera = false;
    }
    if (valor === '4') {
      this.entidad = new clsPersonaTelefonoCorreoSRI();
      this.banderaCartera = true;
    }
    if (valor === '5') {
      this.entidad = new clsAsignacion();
      this.banderaCartera = true;
    }
    if (valor === '6') {
      this.entidad = new clsLead();
      this.banderaCartera = true;
    }
  }

  async onCleanSelect() {
    const miInput: HTMLInputElement = document.getElementById('SubirArchivos') as HTMLInputElement;
    // Llamando a clearFileInput
    this.clearForSelect(miInput);
  }
  clearForSelect(input: HTMLInputElement) {
    this.banderaGuardar = false;
    this.banderaCartera = false;
    input.value = '';
    //window.location.reload();
    this.archivo = null;
    this.ocultar = true;
    this.form.get('title')?.patchValue('');
    this.form.get('archivo')?.reset;
    this.form.patchValue({ archivo: this.archivo });
    this.urlAbs = '';
    this.hojaFile.patchValue('');
    this.countColumns.patchValue('');
    this.countRows.patchValue('');
    this.indicesDeHojas = [];
    this.data = [];
    this.esImagen = false;
    this.esPdf = false;
    this.filtroCartera.patchValue('');
    // Limpiar el FormControl
  }
  async seleccionEntidad() {
    if (this.valorSelecEntidad === '1') {
      this.alertaCarga.showCustomModal('Persona');
      if (this.filtroCartera.invalid === false) {
        //await this.descargarArchivoExcelClienteCartera();
        this.alerta.DescargaModelo('Descargar Modelo Persona');
        this.descargarPlantilla();
      } else {
        this.alerta.ErrorEnLaPeticion('Necesita seleccionar un servicio');
      }
    }
    if (this.valorSelecEntidad === '2') {
      this.alertaCarga.showCustomModal('Telefonos');
      //await this.descargarArchivoExcelClienteCartera();
      this.descargarPlantilla();
      this.alerta.DescargaModelo('Descargar Modelo Telefonos');
    }
    if (this.valorSelecEntidad === '3') {
      this.alertaCarga.showCustomModal('Correos');
      //await this.descargarArchivoExcelClienteCartera();
      this.descargarPlantilla()
      this.alerta.DescargaModelo('Descargar Modelo Correos');
    }
    if (this.valorSelecEntidad === '4') {
      this.alertaCarga.showCustomModal('RUC_Telefono_Correo_SRI');
      if (this.filtroCartera.invalid === false) {
        this.descargarPlantilla();
        this.alerta.DescargaModelo('Descargar Modelo Asignacion');
      } else {
        this.alerta.ErrorEnLaPeticion('Necesita seleccionar un servicio');
      }
    }
    if (this.valorSelecEntidad === '5') {
      this.alertaCarga.showCustomModal('Asignacion');
      if (this.filtroCartera.invalid === false) {
        //await this.descargarArchivoExcelClienteCartera();
        this.descargarPlantilla();
        this.alerta.DescargaModelo('Descargar Modelo Asignacion');
      } else {
        this.alerta.ErrorEnLaPeticion('Necesita seleccionar un servicio');
      }
    }
    if (this.valorSelecEntidad === '6') {
      this.alertaCarga.showCustomModal('LEAD');
      if (this.filtroCartera.invalid === false) {
        //await this.descargarArchivoExcelClienteCartera();
        this.descargarPlantilla();
        this.alerta.DescargaModelo('Descargar Modelo LEAD');
      } else {
        this.alerta.ErrorEnLaPeticion('Necesita seleccionar un servicio');
      }
    }
  }
  descargarPlantilla() {
    if (this.valorSelecEntidad === '1') {
      this.selecionExcel('cargaPersona.xlsx');
    }
    if (this.valorSelecEntidad === '2') {
      this.selecionExcel('cargaTelefonos.xlsx');
    }
    if (this.valorSelecEntidad === '3') {
      this.selecionExcel('cargarCorreos.xlsx');
    }
    if (this.valorSelecEntidad === '4') {
      this.selecionExcel('datosCargaExitosa.xlsx');
    }
    if (this.valorSelecEntidad === '5') {
      this.selecionExcel('cargarAsignaciones.xlsx');
    }
    if (this.valorSelecEntidad === '6') {
      this.selecionExcel('cargarLeadPlantilla.xlsx');
    }

  }
  selecionExcel(valor: string) {
    const url = 'assets/plantillas/' + valor; // ruta dentro de src/assets
    console.log(url);

    const nombreArchivo = valor; // puedes usar el mismo nombre del archivo

    this.http.get(url, { responseType: 'blob' as const }).subscribe({
      next: (blob) => {
        const blobUrl = window.URL.createObjectURL(
          new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        );
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = nombreArchivo;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(blobUrl);
      },
      error: (e) => {
        console.error('No se pudo descargar el archivo:', e);
      }
    });
  }
  cargarInf() {
    let valor: any = this.hojaFile.value;
    let valorComoNumero: number = Number(valor);
    const archivoControl = this.form.get('archivo');
    if (archivoControl) {
      const valorArchivo = archivoControl.value;
      if (valorArchivo) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const workbook = XLSX.read(e.target.result, { type: 'binary' });
          const sheetName = workbook.SheetNames[valorComoNumero];
          const sheet = workbook.Sheets[sheetName];
          const result: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

          if (Array.isArray(result) && result.length > 0) {
            this.headers = result[0];
            this.data = result.slice(1);

            // Proceed only if headers and data are valid
            if (this.headers && this.data) {
              if (this.verificar(this.entidad) === true) {
                this.dataBad = [];
                this.dataGood = [];
                this.ListaErroresXRow = [];
                this.esCorrecto = true;
                this.banderaFiltroCartera = this.verificarSiContieneCartera();
                this.data.forEach((elementos) => {
                  this.obtencionErroresRow(elementos);
                });
                this.countColumns.patchValue(this.headers.length);
                this.countRows.patchValue(this.data.length.toString());
              } else {
                this.alerta.ErrorEnLaPeticion('invalido');
                this.headers = [];
                this.data = [];
                this.onLimpiar2();
              }
            } else {
              this.alerta.ErrorEnLaPeticion('Los encabezados o datos no son válidos.');
              this.data = [];
              this.onLimpiar3();
              //this.onCleanSelect();
            }
          } else {
            this.alerta.ErrorEnLaPeticion('La hoja está vacía o el resultado no es una matriz válida. Seleccione otra hoja.');
            this.data = [];
            this.onLimpiar3();
            //this.onCleanSelect();
          }

        };
        //this.ListarElementos(Number(this.itemFiles.value));
        reader.readAsArrayBuffer(valorArchivo);
      }
    } else {
      this.alerta.ErrorEnLaPeticion('El control del archivo no está presente en el formulario.');
      this.onCleanSelect();
      console.log('entro 3');
    }
  }
  verificar(entidad: any): boolean {
    var entidadCoincide = false;
    const cantidadAtributos = Object.keys(entidad).length;
    const tamHeaders = this.headers.length;
    console.log(cantidadAtributos);
    console.log(tamHeaders);
    console.log(this.headers);
    console.log(Object.keys(entidad));
    for (var i = 0; i < this.headers.length; i++) {
      var objeto = this.headers[i];
      // Comparar propiedades
      var propiedadesCoinciden = true;
      if (
        entidad.hasOwnProperty(objeto) === true &&
        cantidadAtributos === tamHeaders
      ) {
        propiedadesCoinciden = true;
      } else {
        propiedadesCoinciden = false;
      }
      if (propiedadesCoinciden) {
        entidadCoincide = true;
        break;
      }
    }
    return entidadCoincide;
  }
  /**********metodos necesarios */
  obtencionErroresRow(row: any) {
    const resultado: any = {};
    if (this.itemFiles.value === '1') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([3, 4, 5, 6].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([1].includes(indiceInf)) {
          const esLetras = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esLetras;
        }
        if ([2].includes(indiceInf)) {
          const esFechas = this.contieneSoloFecha(objeto);
          resultado[indiceInf] = esFechas;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        this.dataGood.push(row);
      } else if (aux == 'Comprobar') {
        this.banderaMenajeError = true;
        this.dataBad.push(row);
        const valuesArray = Object.values(resultado);
        let messageBad = '';
        for (let i = 0; i < valuesArray.length; i++) {
          if (valuesArray[i] === false) {
            messageBad += this.headers[i] + ' ' + i + ', ';
          }
        }
        let message: string = 'Revise estas columnas: ' + messageBad;
        const ultimaComaIndex = message.lastIndexOf(',');
        if (ultimaComaIndex !== -1) {
          message =
            message.substring(0, ultimaComaIndex) +
            '.' +
            message.substring(ultimaComaIndex + 1);
        }
        let obj: any = { cedula: row[0], estado: false, mensaje: message };
        this.ListaErroresXRow.push(obj);
      }
    }
    if (this.itemFiles.value === '2') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([1, 2].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        this.dataGood.push(row);
      } else if (aux == 'Comprobar') {
        this.banderaMenajeError = true;
        this.dataBad.push(row);
        const valuesArray = Object.values(resultado);
        let messageBad = '';
        for (let i = 0; i < valuesArray.length; i++) {
          if (valuesArray[i] === false) {
            messageBad += this.headers[i] + ' ' + i + ', ';
          }
        }
        let message: string = 'Revise estas columnas: ' + messageBad;
        const ultimaComaIndex = message.lastIndexOf(',');
        if (ultimaComaIndex !== -1) {
          message =
            message.substring(0, ultimaComaIndex) +
            '.' +
            message.substring(ultimaComaIndex + 1);
        }
        let obj: any = { cedula: row[0], estado: false, mensaje: message };
        this.ListaErroresXRow.push(obj);
      }
    }
    if (this.itemFiles.value === '3') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([1].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([2].includes(indiceInf)) {
          const esCorreo = this.contieneSoloCorreo(objeto);
          resultado[indiceInf] = esCorreo;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        this.dataGood.push(row);
      } else if (aux == 'Comprobar') {
        this.banderaMenajeError = true;
        this.dataBad.push(row);
        const valuesArray = Object.values(resultado);
        let messageBad = '';
        for (let i = 0; i < valuesArray.length; i++) {
          if (valuesArray[i] === false) {
            messageBad += this.headers[i] + ' ' + i + ', ';
          }
        }
        let message: string = 'Revise estas columnas: ' + messageBad;
        const ultimaComaIndex = message.lastIndexOf(',');
        if (ultimaComaIndex !== -1) {
          message =
            message.substring(0, ultimaComaIndex) +
            '.' +
            message.substring(ultimaComaIndex + 1);
        }
        let obj: any = { cedula: row[0], estado: false, mensaje: message };
        this.ListaErroresXRow.push(obj);
      }
    }
    if (this.itemFiles.value === '4') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([2, 3, 4, 5, 6].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([1, 9, 10].includes(indiceInf)) {
          const esCorreo = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esCorreo;
        }
        if ([11].includes(indiceInf)) {
          const esAc = this.contieneSoloAC(objeto);
          resultado[indiceInf] = esAc;
        }
        if ([7, 8].includes(indiceInf)) {
          const esCorreo2 = this.contieneSoloCorreo(objeto);
          resultado[indiceInf] = esCorreo2;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        this.dataGood.push(row);
      } else if (aux == 'Comprobar') {
        this.banderaMenajeError = true;
        this.dataBad.push(row);
        const valuesArray = Object.values(resultado);
        let messageBad = '';
        for (let i = 0; i < valuesArray.length; i++) {
          if (valuesArray[i] === false) {
            messageBad += this.headers[i] + ' ' + i + ', ';
          }
        }
        let message: string = 'Revise estas columnas: ' + messageBad;
        const ultimaComaIndex = message.lastIndexOf(',');
        if (ultimaComaIndex !== -1) {
          message =
            message.substring(0, ultimaComaIndex) +
            '.' +
            message.substring(ultimaComaIndex + 1);
        }
        let obj: any = { cedula: row[0], estado: false, mensaje: message };
        this.ListaErroresXRow.push(obj);
      }
    }
    if (this.itemFiles.value === '5') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([1].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([2].includes(indiceInf)) {
          const esCorreo = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esCorreo;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        this.dataGood.push(row);
      } else if (aux == 'Comprobar') {
        this.banderaMenajeError = true;
        this.dataBad.push(row);
        const valuesArray = Object.values(resultado);
        let messageBad = '';
        for (let i = 0; i < valuesArray.length; i++) {
          if (valuesArray[i] === false) {
            messageBad += this.headers[i] + ' ' + i + ', ';
          }
        }
        let message: string = 'Revise estas columnas: ' + messageBad;
        const ultimaComaIndex = message.lastIndexOf(',');
        if (ultimaComaIndex !== -1) {
          message =
            message.substring(0, ultimaComaIndex) +
            '.' +
            message.substring(ultimaComaIndex + 1);
        }
        let obj: any = { cedula: row[0], estado: false, mensaje: message };
        this.ListaErroresXRow.push(obj);
      }
    }
    if (this.itemFiles.value === '6') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([3].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([1, 2, 4, 5, 7, 8, 9, 10].includes(indiceInf)) {
          const esLetras = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esLetras;
        }
        if ([6].includes(indiceInf)) {
          const esCorreo2 = this.contieneSoloCorreo(objeto);
          resultado[indiceInf] = esCorreo2;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        this.dataGood.push(row);
      } else if (aux == 'Comprobar') {
        this.banderaMenajeError = true;
        this.dataBad.push(row);
        const valuesArray = Object.values(resultado);
        let messageBad = '';
        for (let i = 0; i < valuesArray.length; i++) {
          if (valuesArray[i] === false) {
            messageBad += this.headers[i] + ' ' + i + ', ';
          }
        }
        let message: string = 'Revise estas columnas: ' + messageBad;
        const ultimaComaIndex = message.lastIndexOf(',');
        if (ultimaComaIndex !== -1) {
          message =
            message.substring(0, ultimaComaIndex) +
            '.' +
            message.substring(ultimaComaIndex + 1);
        }
        let obj: any = { cedula: row[0], estado: false, mensaje: message };
        this.ListaErroresXRow.push(obj);
      }
    }
  }
  eliminarElementoListaError(row: any): void {
    // Lógica de la operación con los datos de la fila
    const rem = this.ListaErroresXRow.indexOf(row);
    if (rem !== -1) {
      this.ListaErroresXRow.splice(rem, 1);
      //this.countRows.patchValue(this.data.length.toString());
    } else {
      //console.log('Objeto no encontrado en la lista');
    }
  }
  contieneSoloNumeros(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      console.log('entroVacio' + ' ' + valor);
      return true;
    }
    const expresionRegular = /^(?:[0-9]+(?:[.,/\-][0-9]+)?(?: ?[,\-/]? ?[0-9]+(?:[.,/\-][0-9]+)?)*)?$|^VACIO$|^ $|^$/;
    //const expresionRegular = /^(?:[0-9]+(?:[.,/\-][0-9]+)?(?: ?[,\-/]? ?[0-9]+(?:[.,/\-][0-9]+)?)*)?$|^VACIO$|^ $|^$/;
    //const expresionRegular = /^(?:[0-9]+(?:[.,/\-][0-9]+)?(?: ?[,\-/]? ?[0-9]+(?:[.,/\-][0-9]+)?)*[,]?)?$|^VACIO$|^ $|^$/;
    //const expresionRegular = /^(?:[0-9]+(?:[.,/][0-9]+)?(?: ?[,/]? ?[0-9]+(?:[.,/][0-9]+)?)*[,]?)?$|^VACIO$|^ $|^$/;2
    //const expresionRegular = /^(?:[0-9]+(?:[.,/][0-9]+)?(?: ?, ?[0-9]+(?:[.,/-][0-9]+)?)*[,-/]?)?$|^VACIO$|^ $|^$/;1
    //const expresionRegular = /^(?:[0-9]+([.,/][0-9]+)?[,-/]?)?$|^VACIO$|^ $|^$/;
    //const expresionRegular = /^(?:[0-9]+([.,/][0-9]+)?)?$|^VACIO$|^ $|^$/;
    //const expresionRegular = /^(?:[0-9]+(\.,[0-9]+)?)?$|^VACIO$|^ $|^$/;
    return expresionRegular.test(valor);
  }
  contieneSoloIdentificacion(valor: string | null): boolean {
    if (!valor || valor.toUpperCase() === "NULL" || valor.trim() === "VACIO") {
      console.log("entroVacio" + " " + valor);
      return true;
    }

    // Expresión regular para aceptar los formatos requeridos
    const v = valor.trim()
    const expresionRegular = /^(?:\d{10}|\d{13}|[A-Z]\d{9}|^VACIO$|^VACíO$)$/;

    return expresionRegular.test(v);
  }
  contieneSoloCodigo(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      console.log('entroVacio' + ' ' + valor);
      return true;
    }
    //const expresionRegular = /^(?:[0-9]+|[a-zA-Z]*[0-9]+)?$|^VACIO$|^ $|^$/;
    const expresionRegular = /^[a-zA-Z0-9]*$|^VACIO$|^ $|^$/;
    return expresionRegular.test(valor);
  }
  contieneSoloFecha(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      //console.log("entro fechas ........");
      return true;
    }
    const expresionRegular =
      /^(|\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?)|vacio$/;
    return expresionRegular.test(valor);
  }
  contieneSoloCorreo(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      // Si el valor es nulo o vacío, se considera válido (true)
      return true;
    }
    const v = valor.trim()
    // const expresionRegular = /^(?:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|VACIO)?$/;
    const expresionRegular = /^(?:[a-zA-ZñÑ0-9._%+-]+@[a-zA-ZñÑ0-9.-]+\.[a-zA-ZñÑ]{2,}|VACIO)?$/;
    return expresionRegular.test(v);
  }
  contieneSoloHora(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      return true;
    }
    const expresionRegular = /^(?:[0-9]+|[a-zA-Z]*[0-9]+)?$|^VACIO$|^ $|^$|^\d{2}:\d{2}:\d{2}$/;
    return expresionRegular.test(valor);
  }
  contieneSoloUrl(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      return true;
    }
    const expresionRegular = /^(?:[0-9]+|[a-zA-Z]*[0-9]+)?$|^VACIO$|^ $|^$|^\d{2}:\d{2}:\d{2}$|^\/[^\/]+(\/[^\/]+)*\/[^\/]+\.[a-zA-Z0-9]+$/;
    //const expresionRegular =/^(?:[0-9]+|[a-zA-Z]*[0-9]+)?$|^VACIO$|^ $|^$|^\d{2}:\d{2}:\d{2}$|^~\/[^\/]+(\/[^\/]+)*\/[^\/]+\.[a-zA-Z0-9]+$/;
    //const expresionRegular = /^(?:[0-9]+|[a-zA-Z]*[0-9]+)?$|^VACIO$|^ $|^$|^\d{2}:\d{2}:\d{2}$|^\/[^\/]+(\/[^\/]+)*\/[^\/]+\.[a-zA-Z0-9]+$/;

    return expresionRegular.test(valor);
  }
  contieneAmbos(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      // Si el valor es nulo o vacío, se considera válido (true)
      return true;
    }
    // Expresión regular para validar números de celular o correos electrónicos
    //const expresionRegular = /^(0\d{8,9}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;
    const expresionRegular = /^(0\d{9}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;
    return expresionRegular.test(valor);
  }
  contieneSoloCelularesCorreo(valor: string | null): boolean {
    if (!valor || valor.trim() === '' || valor.toUpperCase().trim() === 'NULL') {
      console.log('entroVacio: ' + valor);
      return true;
    }
    // Elimina espacios y evalúa solo la parte limpia
    const valorLimpio = valor.trim();
    //const expresionRegular = /^(?:[0-9]+)$|^VACIO$/;
    const expresionRegular = /^(?:[0-9]+)$|^VACIO$|^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return expresionRegular.test(valorLimpio);
  }
  
  /***************************************************************************** */
  todoCorrecto(param: any): string {
    const valores = Object.values(param);
    const todosSonTrue = valores.every((valor) => valor === true);
    let res: string = '';
    if (todosSonTrue === true) {
      res = 'Correcto';
    } else {
      res = 'Comprobar';
    }
    return res;
  }
  index = 0;

  aplicarValidacionElemento(valor: string, posicion: number): boolean {
    let res: boolean = false;
    if (this.itemFiles.value === '1') {
      if ([3, 4, 5, 6].includes(posicion)) {
        res = this.contieneSoloNumeros(valor);
      }
      if ([0].includes(posicion)) {
        res = this.contieneSoloIdentificacion(valor);
      }
      if ([1].includes(posicion)) {
        res = this.contieneSoloLetras(valor);
      }
      if ([2].includes(posicion)) {
        res = this.contieneSoloFecha(valor);
      }
    } //Para ClienteCartera
    if (this.itemFiles.value === '2') {
      if ([1, 2].includes(posicion)) {
        res = this.contieneSoloNumeros(valor);
      }
      if ([0].includes(posicion)) {
        res = this.contieneSoloIdentificacion(valor);
      }
    } //Para ClienteCartera
    if (this.itemFiles.value === '3') {
      if ([1,].includes(posicion)) {
        res = this.contieneSoloNumeros(valor);
      }
      if ([0].includes(posicion)) {
        res = this.contieneSoloIdentificacion(valor);
      }
      if ([2].includes(posicion)) {
        res = this.contieneSoloCorreo(valor);
      }
    } //Para ClienteCartera
    if (this.itemFiles.value === '4') {
      if ([2, 3, 4, 5, 6].includes(posicion)) {
        res = this.contieneSoloNumeros(valor);
      }
      if ([0].includes(posicion)) {
        res = this.contieneSoloIdentificacion(valor);
      }
      if ([7, 8].includes(posicion)) {
        res = this.contieneSoloCorreo(valor);
      }
      if ([1, 9, 10].includes(posicion)) {
        res = this.contieneSoloLetras(valor);
      }
      if ([11].includes(posicion)) {
        res = this.contieneSoloAC(valor);
      }
    } //Para ClienteCartera
    if (this.itemFiles.value === '5') {
      if ([1].includes(posicion)) {
        res = this.contieneSoloNumeros(valor);
      }
      if ([0].includes(posicion)) {
        res = this.contieneSoloIdentificacion(valor);
      }
      if ([2].includes(posicion)) {
        res = this.contieneSoloLetras(valor);
      }
    } //Para ClienteCartera
    if (this.itemFiles.value === '6') {
      if ([3].includes(posicion)) {
        res = this.contieneSoloNumeros(valor);
      }
      if ([0].includes(posicion)) {
        res = this.contieneSoloIdentificacion(valor);
      }
      if ([1, 2, 4, 5, 7, 8, 9, 10].includes(posicion)) {
        res = this.contieneSoloLetras(valor);
      }
      if ([6].includes(posicion)) {
        res = this.contieneSoloCorreo(valor);
      }
    } //Para ClienteCartera

    return res;
  }

  async procesarDatos() {
    await this.procesarTodoDatos();
  }
  cElem: number = 0;
  vDataTam: number = 0;
  async guardarTodo() {
    try {
      this.vDataTam = this.data.length;
      for (const row of this.data) {
        //console.log(row);
        await this.agregarObjeto(row);
        this.cElem += 1;
      }
      if (this.cElem === this.vDataTam) {
        this.alerta.ExitoEnLaPeticion(
          'Todos los objetos se han guardado correctamente.'
        );
        await this.onLimpiar2();
      }
    } catch (error) {
      this.alerta.ErrorEnLaPeticion('Error al guardar objetos:' + ' ' + error);
    }

  }
  contieneSoloLetras(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      return true;
    }
    const textoLimpio = valor
      ?.replace(/[\u200E\u200F\u202A-\u202E]/g, '') // Elimina caracteres invisibles Unicode
      .replace(/\s+/g, ' ') // Reemplaza múltiples espacios por un único espacio
      .trim();
    const expresionRegular = /^[\p{L}0-9 áéíóúÁÉÍÓÚñÑ.,;:"/\-$*()@_°#~¿¡!%\/º×\n\r?&=–$´'\[\]+]+$/u;
    return expresionRegular.test(textoLimpio);
  }
  corregirCodificacion(valor: string): string {
    return valor
      .replace(/Ã/g, "Í")
      .replace(/Ã“/g, "Ó")
      .replace(/Ã‰/g, "É")
      .replace(/Ã/g, "Á")
      .replace(/Ãš/g, "Ú")
      .replace(/Ã±/g, "ñ")
      .replace(/Ã‘/g, "Ñ");
  }
  contieneSoloAC(valor: string | null): boolean {
    if (
      valor === 'NULL' ||
      valor === 'null' ||
      valor === null ||
      valor === ''
    ) {
      return true;
    }
    const textoLimpio = this.corregirCodificacion(valor ?? "")
      .replace(/[\u200E\u200F\u202A-\u202E]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const expresionRegular = /^[\p{L}\p{M}0-9\s.,;:"/\-$*()@_°#~¿¡!%\/º×\n\r?&=–$´'\[\]+]+$/u;
    return expresionRegular.test(textoLimpio);
  }
  valaux: number = 0;
  listaTipos: any[] = [];
  async procesarTodoDatos(): Promise<string> {
    let retorno: string = '';
    let nombre: string = this.archivo?.name ?? "";
    let listrowsG: any[] = [];
    let listrowsB: any[] = [];
    try {
      const aux = this.data.length;
      let objInf: any = {};
      for (const row of this.data) {
        if (this.procesarFila(row)['bandera'] === false) {
          listrowsG.push(row);
          this.valaux++;
        } else {
          objInf = { nombreArchivo: this.archivo?.name, mensaje: this.procesarFila(row)['mensaje'], posicion: this.data.indexOf(row), elemento: row }
          listrowsB.push(objInf);
          this.listaTipos = listrowsB;
        }
      }
      let elim: any[] = listrowsB.map((item: any) => ({
        row: item['elemento']
      }));
      for (const row of elim) {
        this.eliminarObjeto(row['row']);
      }
      if (this.valaux === aux) {
        this.alerta.ExitoEnLaPeticion('Todos los objetos se han procesado correctamente.');
        retorno = 'si';
        this.banderaGuardar = true;
      } else {
        const msg1 = 'Se han procesado correctamente ' + listrowsG.length;
        const msg2 = 'Se han procesado incorrectamente ' + listrowsB.length + ',se procedio a la eliminacion de las filas incorrectas. Al precionar en guardar solo se guardara los filas correctas y no las incorrectas';
        if (listrowsB.length > 0 && retorno != 'si') {
          const msg3 = 'Se genero el archivo con los errores para su descarga';
          this.mostrar2Alertas(msg1, msg2, msg3, 1);
        } else {
          const msg3 = 'No se genero el archivo con los errores para su descarga';
          this.mostrar2Alertas(msg1, msg2, msg3, 0);
        }
      }
    } catch (error) {
      console.error('Error processing data', error);
    }

    listrowsG = [];
    listrowsB = [];
    return retorno;
  }
  async mostrar2Alertas(msg1: string, msg2: string, msg3: string, descarga: number) {
    try {
      // Muestra la primera alerta y espera la respuesta del usuario
      const respuesta1 = await this.alerta.AlertaProcesadosBien(msg1);
      // Si el usuario confirma la primera alerta, muestra la segunda alerta
      if (respuesta1) {
        const respuesta2 = await this.alerta.AlertaProcesadosMal(msg2);
        if (respuesta2) {
          const respuesta3 = await this.alerta.AlertaProcesadosBien(msg3);
          if (descarga === 1) {
            this.descargarArchivoExcelTipo('InformeErrores');
          }
          this.banderaGuardar = true;
        }
        // Aquí puedes realizar acciones adicionales según la respuesta de la segunda alerta
      }
    } catch (error) {
      // Maneja cualquier error que ocurra durante la ejecución de las alertas
      console.error('Error al mostrar las alertas:', error);
    }
  }
  async mostrar4Alertas(msg1: string, msg2: string, msg3: string, msg4: string) {
    try {
      // Muestra la primera alerta y espera la respuesta del usuario
      const respuesta1 = await this.alerta.AlertaProcesadosBien(msg1);
      // Si el usuario confirma la primera alerta, muestra la segunda alerta
      if (respuesta1) {
        const respuesta2 = await this.alerta.AlertaProcesadosBien(msg2);
        if (respuesta2) {
          const respuesta3 = await this.alerta.AlertaProcesadosBien(msg3);
          if (respuesta3) {
            const respuesta4 = await this.alerta.AlertaProcesadosMal(msg4);
          }
        }
        // Aquí puedes realizar acciones adicionales según la respuesta de la segunda alerta
      }
    } catch (error) {
      // Maneja cualquier error que ocurra durante la ejecución de las alertas
      console.error('Error al mostrar las alertas:', error);
    }
  }
  validarDatosRow(row: any): any {
    let retorno: any = {};
    const validaciones = Object.keys(this.entidad).map((clave, indice) => ({
      indice: indice,
      requerido: true,
      mensaje: `El campo ${clave} está vacío.`
    }));
    retorno = { mensaje: null, estado: 'Correcto' };
    for (const regla of validaciones) {
      const value = row[regla.indice].toString() === " " ? "" : row[regla.indice].toString();
      if (regla.requerido && value === "") {
        retorno = { mensaje: regla.mensaje, estado: 'Incorrecto' };
        break; // Exit the loop early if a validation fails
      }
    }
    return retorno;
  }
  onLimpiar() {
    // Obtener la referencia al elemento input
    const inputElement =
      this.elementRef?.nativeElement.querySelector('#SubirArchivo'); // Ajusta el selector según corresponda con el id del input
    // Llamar al método clearFileInput con el elemento input como argumento
    this.clearFileInput(inputElement);
  }
  async onLimpiar2() {
    // Obtener la referencia al elemento input
    const miInput: HTMLInputElement = document.getElementById(
      'SubirArchivos'
    ) as HTMLInputElement;
    // Llamando a clearFileInput
    this.clearFileInput(miInput);
  }
  async onLimpiar3() {
    // Obtener la referencia al elemento input
    const miInput: HTMLInputElement = document.getElementById(
      'SubirArchivos'
    ) as HTMLInputElement;
    // Llamando a clearFileInput
    this.clearFileCargaInput(miInput);
  }
  verificarSiContieneCartera(): boolean {
    let valor: boolean = false;
    for (let i = 0; i < this.headers.length; i++) {
      if (this.headers[i] === 'id_cartera') {
        valor = true;
      } else {
        valor = false;
      }
    }
    return valor;
  }
  clearFileCargaInput(input: HTMLInputElement) {
    this.banderaGuardar = false;
    // this.banderaCartera =false;
    this.banderaMenajeError = false;
    this.banderaBusqueda = false;
    // input.value = '';
    //window.location.reload();
    // this.archivo = null;
    this.ocultar = true;
    this.countColumns.patchValue('');
    this.countRows.patchValue('');
    this.ListaErroresXRow = [];
    this.filtroMensaje.patchValue('');
    // this.indicesDeHojas = [];
    // this.data = [];
    this.esImagen = false;
    this.esPdf = false;
    this.filtroCartera.patchValue('');
    // Limpiar el FormControl para cambiar fila en caso de que una hoja sea vacia.
  }
  contieneSoloDireccion(valor: string | null): boolean {
    if (valor === 'NULL' || valor === 'null' || valor === null || valor === '') {
      return true; // Permite valores vacíos o nulos
    }

    const textoLimpio = valor
      ?.replace(/[\u200E\u200F\u202A-\u202E]/g, '') // Elimina caracteres invisibles Unicode
      .replace(/\s+/g, ' ') // Reemplaza múltiples espacios por uno
      .trim(); // Elimina espacios iniciales y finales

    const expresionRegular = /^[\p{L}0-9 áéíóúÁÉÍÓÚñÑ.,;:/\-$*()@_°#~¿¡!%"'¨\/º×\n\r?&=–$´' \[\]+]+$/u;

    return expresionRegular.test(textoLimpio);

  }
  clearFileInput(input: HTMLInputElement) {
    this.banderaGuardar = false;
    this.banderaCartera = false;
    this.banderaMenajeError = false;
    input.value = '';
    //window.location.reload();
    this.archivo = null;
    this.ocultar = true;
    this.form.get('title')?.patchValue('');
    this.form.get('archivo')?.reset;
    this.form.patchValue({ archivo: this.archivo });
    this.itemFiles.patchValue('');
    this.urlAbs = '';
    this.hojaFile.patchValue('');
    this.countColumns.patchValue('');
    this.countRows.patchValue('');
    this.indicesDeHojas = [];
    this.data = [];
    this.esImagen = false;
    this.esPdf = false;
    this.filtroCartera.patchValue('');
    // Limpiar el FormControl
  }
  /***Para limpiar el archivo cargado de la seccion Carga Masiva para cambiar hojas*/
  procesarFila(row: any): any {
    let variable: any = {};
    if (this.validarDatosRow(row)['mensaje'] !== null && this.validarDatosRow(row)['estado'] === 'Incorrecto') {
      variable = { mensaje: this.validarDatosRow(row)['mensaje'], estado: this.validarDatosRow(row)['estado'], bandera: true };
      this.manejarProblema();
    } else {
      variable = { mensaje: null, estado: 'Correcto', bandera: false }
    }
    return variable;
  }
  row!: any;
  manejarProblema() {
    this.alerta.ErrorEnLaPeticion('Se ha detectado un problema con los datos de entrada.');
  }
  async onModelChange() {
    await this.guardarTodo();
    this.onLimpiar2();
  }
  async agregarObjeto(row: any) {
    let objCliente: any;
    let banderaCarga: boolean = false;
    if (this.itemFiles.value === '1') {
      let finCXC = '';
      let finClienteCarteraGestor = '';
      let cartera: number = Number(this.filtroCartera.value);
      //const gestor: number = Number(this.Usuario.id_gestor);
      const minDate = new Date('1969-12-31').toISOString().split('T')[0];
      let ocM: any = {
        cli_identificacion: row[0],
        cli_tipo_identificacion: row[1],
        cli_nombres: (row[2] === '' || row[2] === 'VACIO' || row[2] === 'vacio' || row[2] === ' ') ? null : row[2].toUpperCase(),
        cli_genero: row[3] === '' ? null : row[3].toUpperCase(),
        cli_estado_civil: row[4] === '' ? null : row[4].toString(),
        cli_ocupacion: (row[5] === '' || row[5] === 'VACIO' || row[5] === 'vacio' || row[5] === ' ') ? null : row[5].toUpperCase(),
        cli_fecha_nacimiento: this.solucionarFecha(row[6]) === '' ? minDate : this.solucionarFecha(row[6]),
        cli_score: row[7] === '' ? null : row[7].toString(),
        cli_fallecido: row[8] === '' ? null : row[8].toString(),
        cli_fecha_fallecido: this.solucionarFecha(row[9]) === '' ? minDate : this.solucionarFecha(row[9]),
        cli_observacion: (row[10] === '' || row[10] === 'VACIO' || row[10] === 'vacio' || row[10] === ' ') ? null : row[10].toUpperCase(),
        cli_provincia: (row[11] === '' || row[11] === 'VACIO' || row[11] === 'vacio' || row[11] === ' ') ? null : row[11].toUpperCase(),
        cli_canton: (row[12] === '' || row[12] === 'VACIO' || row[12] === 'vacio' || row[12] === ' ') ? null : row[12].toUpperCase(),
        cli_parroquia: (row[13] === '' || row[13] === 'VACIO' || row[13] === 'vacio' || row[13] === ' ') ? null : row[13].toUpperCase(),
        id_cartera: cartera,
        id_gestor: 2
      };
      this.row = row;
      ocM['cli_fecha_nacimiento'] = ocM['cli_fecha_nacimiento'] === '1969-12-31' ? null : ocM['cli_fecha_nacimiento'];
      ocM['cli_fecha_fallecido'] = ocM['cli_fecha_fallecido'] === '1969-12-31' ? null : ocM['cli_fecha_fallecido'];
      //this.clienteCarterAgregar(ocM['cli_identificacion'],1,cartera,Number(this.Usuario.id_gestor),ocM);
    }


  }//fin del metodo agregar

  eliminarObjeto(row: any): void {
    // Lógica de la operación con los datos de la fila
    const rem = this.data.indexOf(row);
    if (rem !== -1) {
      this.data.splice(rem, 1);
      this.countRows.patchValue(this.data.length.toString());
      const valor: number = Number(this.countRows.value);
      if (valor === 0) {
        this.onLimpiar2();
      }
    } else {
      console.log('Objeto no encontrado en la lista');
    }
  }
  solucionarFecha(valor: string): string {
    let v = '';
    let banderaFechaV = false;
    const date = new Date(valor); // Convertir la cadena a un objeto Date
    if (!isNaN(date.getTime())) {
      banderaFechaV = true;
    } else {
      banderaFechaV = false;

    }
    if (banderaFechaV === true) {
      date.setDate(date.getDate());
      let h = date.toISOString();
      if (h === "1969-12-31T00:00:00.000Z" || h === '1969-12-31') {
        v = '';
      } else {
        v = h;
      }
    } else {
      v = '';
    }

    return v;
  }
  desactivaXCartera() {
    const seleccion: any = this.filtroCartera.value;
    console.log(seleccion);
    if (this.valorSelecEntidad === '1') {
      const valorNumerico: number = Number(seleccion);
      // this.api
      //   .GetClienteDesactivados(0, 0, valorNumerico)
      //   .pipe(
      //     map((tracks) => {
      //       let valor: any = tracks['data'];
      //       if (valor === 1) {
      //         console.log('se cambio');
      //       }
      //     }),
      //     catchError((error) => {
      //       throw new Error(error);
      //     })
      //   )
      //   .subscribe();
    }
    if (this.valorSelecEntidad === '2') {
      const valorNumerico: number = Number(seleccion);
      // this.api
      //   .GetCxcOperacionFracionadoDesactivado(0, 0,valorNumerico)
      //   .pipe(
      //     map((tracks) => {
      //       let valor: any = tracks['data'];
      //       if (valor === 1) {
      //         console.log('se cambio')
      //       }
      //     }),
      //     catchError((error) => {
      //       throw new Error(error);
      //     })
      //   )
      //   .subscribe();
    }
    if (this.valorSelecEntidad === '20') {
      const valorNumerico: number = Number(seleccion);
    }
    if (this.valorSelecEntidad === '21') {
      const valorNumerico: number = Number(seleccion);

    }
  }
  descargarArchivoExcelTipo(valor: string) {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(this.listaTipos);
    XLSX.utils.book_append_sheet(wb, ws, valor);
    const name = valor + '.xlsx';
    const nombreArchivo = name;
    XLSX.writeFile(wb, nombreArchivo);
  }
  seleccionFiltro() {
    const valor = this.filtroMensaje.value;
    if (valor === 'Correcto') {
      this.banderaBusqueda = false;
      this.mostrarDatosCorrectos();
    }
    if (valor === 'Incorrectos') {
      this.banderaBusqueda = false;
      this.mostrarDatosIncorrectos();
    }
    if (valor === 'Filtro') {
      this.banderaBusqueda = !this.banderaBusqueda;
    }
    if (valor === 'Todos') {
      this.banderaBusqueda = false;
      this.cargarInf();
    }
  }
  mostrarDatosIncorrectos() {
    this.banderaMenajeError = true;
    this.data = this.dataBad;
  }
  mostrarDatosCorrectos() {
    this.data = this.dataGood;
    this.banderaMenajeError = false;
  }
  async limpiarFiltro() {
    this.filtroCartera.patchValue('');
    //this.busquedaForm.get('parametro')?.patchValue('');
    this.busquedaForm.reset;
    this.busquedaForm.patchValue({ parametro: '', opcionBusqueda: '' });
    this.busquedaForm.get('opcionBusqueda')?.patchValue('');
    this.busquedaForm.get('parametro')?.patchValue('');
    this.cargarInf();
  }
  verificarErroresRowXDesabilitarBotonSaved(row: any): boolean {
    let resDesabilitarBoton: boolean = false;
    const resultado: any = {};
    if (this.itemFiles.value === '1') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([3, 4, 5, 6].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([1].includes(indiceInf)) {
          const esLetras = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esLetras;
        }
        if ([2].includes(indiceInf)) {
          const esFechas = this.contieneSoloFecha(objeto);
          resultado[indiceInf] = esFechas;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        resDesabilitarBoton = false;
      } else if (aux == 'Comprobar') {
        resDesabilitarBoton = true;
      }
    }
    if (this.itemFiles.value === '2') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([1, 2].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        resDesabilitarBoton = false;
      } else if (aux == 'Comprobar') {
        resDesabilitarBoton = true;
      }
    }
    if (this.itemFiles.value === '3') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([1].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([2].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloCorreo(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        resDesabilitarBoton = false;
      } else if (aux == 'Comprobar') {
        resDesabilitarBoton = true;
      }
    }
    if (this.itemFiles.value === '4') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([2, 3, 4, 5, 6].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([7, 8].includes(indiceInf)) {
          const escorreo = this.contieneSoloCorreo(objeto);
          resultado[indiceInf] = escorreo;
        }
        if ([1, 9, 10].includes(indiceInf)) {
          const esletras = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esletras;
        }
        if ([11].includes(indiceInf)) {
          const esAc = this.contieneSoloAC(objeto);
          resultado[indiceInf] = esAc;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        resDesabilitarBoton = false;
      } else if (aux == 'Comprobar') {
        resDesabilitarBoton = true;
      }
    }
    if (this.itemFiles.value === '5') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([1].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([2].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        resDesabilitarBoton = false;
      } else if (aux == 'Comprobar') {
        resDesabilitarBoton = true;
      }
    }
    if (this.itemFiles.value === '6') {
      for (const [indiceInf, objeto] of row.entries()) {
        if ([3].includes(indiceInf)) {
          const esNumero = this.contieneSoloNumeros(objeto);
          resultado[indiceInf] = esNumero;
        }
        if ([0].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloIdentificacion(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([1, 2, 4, 5, 7, 8, 9, 10].includes(indiceInf)) {
          const esIdentificacion = this.contieneSoloLetras(objeto);
          resultado[indiceInf] = esIdentificacion;
        }
        if ([6].includes(indiceInf)) {
          const esCorreo = this.contieneSoloCorreo(objeto);
          resultado[indiceInf] = esCorreo;
        }
      }
      let aux = this.todoCorrecto(resultado);
      if (aux === 'Correcto') {
        resDesabilitarBoton = false;
      } else if (aux == 'Comprobar') {
        resDesabilitarBoton = true;
      }
    }

    return resDesabilitarBoton;
  }
  busquedaXFiltro() {
    this.banderaMenajeError = true;
    const valorBusq = this.busquedaForm.get('parametro')?.value;
    this.ListaErroresXRow = [];
    let valorAuxiliar = '';
    let arrayResp: any[] = [];
    console.log(this.ListaErroresXRow.length);
    const selectedIndex = this.headers.indexOf(
      this.busquedaForm.get('opcionBusqueda')?.value
    );
    console.log(
      'Valor seleccionado:',
      this.busquedaForm.get('opcionBusqueda')?.value
    );
    console.log('Posición seleccionada:', selectedIndex);
    this.data = this.data.filter((elemento) => {
      const valor = this.convertirStringATipo(
        valorBusq,
        typeof elemento[selectedIndex]
      );
      if (valor === 'Tipo no soportado') {
        return elemento[selectedIndex] === valorBusq;
      } else {
        return elemento[selectedIndex] === valor;
      }
    });
    this.data.forEach((elemento) => {
      this.obtencionErroresRow(elemento);
      arrayResp.push(elemento[0]);
    });

    arrayResp.forEach((elemento) => {
      const existe = this.ListaErroresXRow.some((elemento2) => {
        return elemento2['cedula'] === elemento;
      });

      // Hacer algo si existe un elemento que cumple la condición
      if (existe) {
        console.log(
          'Se encontró un elemento en ListaErroresXRow con la misma cedula.'
        );
        // Aquí puedes agregar cualquier acción que necesites realizar
      }
    });
  }

  isButtonDisabled(): boolean {
    if (this.banderaCartera === false) {
      return this.itemFiles.invalid;
    } else {
      return this.filtroCartera.invalid;
    }

  }

  convertirStringATipo(str: string, tipo: string): number | string {
    switch (tipo) {
      case 'number':
        return Number(str);
      default:
        return 'Tipo no soportado';
    }
  }

  async guardarMasivo() {
    await this.guardarMasiva();
    //this.alerta.ExitoEnLaPeticion('Todos los objetos se han guardado correctamente.');
    await this.onLimpiar2();
    this.banderaGuardar = false;
  }

  guardarMasiva() {
    this.CargaMasivaPost = [];
    let listaMantienen: any[] = [];
    let listaDNoInsertados: any[] = [];
    /*****Agregar un for que recorra  la lista y aplicar esto */
    if (this.valorSelecEntidad === '1') {
      for (const rowf of this.data) {
        const minDate = new Date('1969-12-31').toISOString().split('T')[0];
        let ocD: any = {
          per_identificacion: rowf[0].toString(),
          per_nombrecompleto: (rowf[1] === '' || rowf[1] === 'VACIO' || rowf[1] === 'vacio' || rowf[1] === ' ') ? null : rowf[1].toUpperCase(),
          per_fechanacimiento: this.solucionarFecha(rowf[2]) === '' ? minDate : this.solucionarFecha(rowf[2]),
          per_genero: rowf[3] === '' ? null : rowf[3].toString(),
          per_idestadocivil: rowf[4] === '' ? null : rowf[4].toString(),
          per_fallecido: (rowf[5] === '' || rowf[5] === 'VACIO' || rowf[5] === 'vacio' || rowf[5] === ' ') ? null : rowf[5].toString(),
          per_esempresa: (rowf[6] === '' || rowf[6] === 'VACIO' || rowf[6] === 'vacio' || rowf[6] === ' ') ? null : rowf[6].toString(),
          serv_id: Number(this.filtroCartera.value)
        };

        this.CargaMasivaPost.push(ocD);
      }
      let om: cargaMasiva = {
        entidad: 'persona', listado: this.CargaMasivaPost
      };
      this.isLoading = true;
      let datosinsertados: number = 0;
      let datosactualizados: number = 0;
      let datosnoinsertados: number = 0;
      this.alerta.AlertaProcesadosBien('!Esperar por lo menos 1min , luego de este tiempo se podra apreciar las otras alertas informativas que saben aparecer cuando este proceso de carga finalice!!').then((result) => {
        if (result) {
          this.api.PostCargaMasiva(om).pipe(tap((res: CargaMasivaResponse) => {
            if (res.exito === 1) {
              for (const row of res.data) {
                if (row['exito'] === 4) {
                  listaMantienen.push(row)
                }
                if (row['exito'] === 3) {
                  listaDNoInsertados = row['data'];
                  datosnoinsertados = row['data'];
                }
                if (row['exito'] === 2) {
                  datosactualizados = row['data'];
                }
                if (row['exito'] === 1) {
                  datosinsertados = row['data'];
                }
              }//fin del for
              const msg1M = 'Se han Mantenido  ' + listaMantienen.length + ' ' + 'datos';
              const msg2M = 'Se han Actualizado ' + datosactualizados + ' ' + 'datos';
              const msg3M = 'Se han Registrado ' + datosinsertados + ' ' + 'datos';
              const msg4M = 'No se han Registrado ' + datosnoinsertados + ' ' + 'datos';
              this.mostrar4Alertas(msg1M, msg2M, msg3M, msg4M);
              if (listaDNoInsertados.length > 0) {
                const wb = XLSX.utils.book_new();
                const wsTelefono = XLSX.utils.json_to_sheet(listaDNoInsertados);
                XLSX.utils.book_append_sheet(wb, wsTelefono, 'DatosInexistentes');
                XLSX.writeFile(wb, 'informeDatosInexistentes.xlsx');
              }
            }





            // aquí tu lógica de éxito
          }),
            catchError(err => {
              // Evita propagar al interceptor si no quieres alerta global
              console.error('PostCargaMasiva error:', err);
              // Si quieres mostrar tu propia alerta, hazlo aquí:
              // this.alerta.ErrorEnLaOperacion();
              return EMPTY; // <- corta el stream sin reventar globalmente
            }),
            finalize(() => this.isLoading = false)
          ).subscribe();






        }// fin del if










      });




      // let datosinsertados:number=0;
      // let datosactualizados:number=0;
      // let datosnoinsertados:number=0;




    }
    if (this.valorSelecEntidad === '2') {
      for (const rowf of this.data) {
        //const minDate = new Date('1969-12-31').toISOString().split('T')[0];
        let ocD: any = {
          per_identificacion: rowf[0].toString(),
          tiptelf_id: (rowf[1] === '' || rowf[1] === 'VACIO' || rowf[1] === 'vacio' || rowf[1] === ' ') ? null : Number(rowf[1].toString()),
          telf_numero: rowf[2] === '' ? null : rowf[2].toString()
        };

        this.CargaMasivaPost.push(ocD);
      }
      let om: cargaMasiva = {
        entidad: 'telefono', listado: this.CargaMasivaPost
      };
      this.isLoading = true;
      let datosinsertados: number = 0;
      let datosactualizados: number = 0;
      let datosnoinsertados: number = 0;
      this.alerta.AlertaProcesadosBien('!Esperar por lo menos 1min , luego de este tiempo se podra apreciar las otras alertas informativas que saben aparecer cuando este proceso de carga finalice!!').then((result) => {
        if (result) {
          this.api.PostCargaMasiva(om).pipe(tap((res: CargaMasivaResponse) => {
            if (res.exito === 1) {
              for (const row of res.data) {
                if (row['exito'] === 4) {
                  listaMantienen.push(row)
                }
                if (row['exito'] === 3) {
                  listaDNoInsertados = row['data'];
                  datosnoinsertados = row['data'];
                }
                if (row['exito'] === 2) {
                  datosactualizados = row['data'];
                }
                if (row['exito'] === 1) {
                  datosinsertados = row['data'];
                }
              }//fin del for
              const msg1M = 'Se han Mantenido  ' + listaMantienen.length + ' ' + 'datos';
              const msg2M = 'Se han Actualizado ' + datosactualizados + ' ' + 'datos';
              const msg3M = 'Se han Registrado ' + datosinsertados + ' ' + 'datos';
              const msg4M = 'No se han Registrado ' + datosnoinsertados + ' ' + 'datos';
              this.mostrar4Alertas(msg1M, msg2M, msg3M, msg4M);
              if (listaDNoInsertados.length > 0) {
                const wb = XLSX.utils.book_new();
                const wsTelefono = XLSX.utils.json_to_sheet(listaDNoInsertados);
                XLSX.utils.book_append_sheet(wb, wsTelefono, 'DatosInexistentes');
                XLSX.writeFile(wb, 'informeDatosInexistentes.xlsx');
              }
            }





            // aquí tu lógica de éxito
          }),
            catchError(err => {
              // Evita propagar al interceptor si no quieres alerta global
              console.error('PostCargaMasiva error:', err);
              // Si quieres mostrar tu propia alerta, hazlo aquí:
              // this.alerta.ErrorEnLaOperacion();
              return EMPTY; // <- corta el stream sin reventar globalmente
            }),
            finalize(() => this.isLoading = false)
          ).subscribe();
        }// fin del if
      });
    }
    if (this.valorSelecEntidad === '3') {
      for (const rowf of this.data) {
        //const minDate = new Date('1969-12-31').toISOString().split('T')[0];
        let ocD: any = {
          per_identificacion: rowf[0].toString(),
          corr_tip_id: (rowf[1] === '' || rowf[1] === 'VACIO' || rowf[1] === 'vacio' || rowf[1] === ' ') ? null : Number(rowf[1].toString()),
          cor_mail: rowf[2] === '' ? null : rowf[2].toString()
        };

        this.CargaMasivaPost.push(ocD);
      }
      let om: cargaMasiva = {
        entidad: 'correo', listado: this.CargaMasivaPost
      };
      this.isLoading = true;
      let datosinsertados: number = 0;
      let datosactualizados: number = 0;
      let datosnoinsertados: number = 0;
      this.alerta.AlertaProcesadosBien('!Esperar por lo menos 1min , luego de este tiempo se podra apreciar las otras alertas informativas que saben aparecer cuando este proceso de carga finalice!!').then((result) => {
        if (result) {
          this.api.PostCargaMasiva(om).pipe(tap((res: CargaMasivaResponse) => {
            if (res.exito === 1) {
              for (const row of res.data) {
                if (row['exito'] === 4) {
                  listaMantienen.push(row)
                }
                if (row['exito'] === 3) {
                  listaDNoInsertados = row['data'];
                  datosnoinsertados = row['data'];
                }
                if (row['exito'] === 2) {
                  datosactualizados = row['data'];
                }
                if (row['exito'] === 1) {
                  datosinsertados = row['data'];
                }
              }//fin del for
              const msg1M = 'Se han Mantenido  ' + listaMantienen.length + ' ' + 'datos';
              const msg2M = 'Se han Actualizado ' + datosactualizados + ' ' + 'datos';
              const msg3M = 'Se han Registrado ' + datosinsertados + ' ' + 'datos';
              const msg4M = 'No se han Registrado ' + datosnoinsertados + ' ' + 'datos';
              this.mostrar4Alertas(msg1M, msg2M, msg3M, msg4M);
              if (listaDNoInsertados.length > 0) {
                const wb = XLSX.utils.book_new();
                const wsTelefono = XLSX.utils.json_to_sheet(listaDNoInsertados);
                XLSX.utils.book_append_sheet(wb, wsTelefono, 'DatosInexistentes');
                XLSX.writeFile(wb, 'informeDatosInexistentes.xlsx');
              }
            }





            // aquí tu lógica de éxito
          }),
            catchError(err => {
              // Evita propagar al interceptor si no quieres alerta global
              console.error('PostCargaMasiva error:', err);
              // Si quieres mostrar tu propia alerta, hazlo aquí:
              // this.alerta.ErrorEnLaOperacion();
              return EMPTY; // <- corta el stream sin reventar globalmente
            }),
            finalize(() => this.isLoading = false)
          ).subscribe();
        }// fin del if
      });
    }
    if (this.valorSelecEntidad === '4') {
      for (const rowf of this.data) {
        let ocD: any = {
          per_identificacion: rowf[0].toString(),
          razonSocial: (rowf[1].toString() === 'VACIO' || rowf[1] === 'vacio' || rowf[1] === ' ') ? null : rowf[1].toString(),
          telefono1: (rowf[2].toString() === 'VACIO' || rowf[2] === 'vacio' || rowf[2] === ' ') ? null : rowf[2].toString(),
          telefono2: (rowf[3].toString() === 'VACIO' || rowf[3] === 'vacio' || rowf[3] === ' ') ? null : rowf[3].toString(),
          telefono3: (rowf[4].toString() === 'VACIO' || rowf[4] === 'vacio' || rowf[4] === ' ') ? null : rowf[4].toString(),
          telefono4: (rowf[5].toString() === 'VACIO' || rowf[5] === 'vacio' || rowf[5] === ' ') ? null : rowf[5].toString(),
          telefono5: (rowf[6].toString() === 'VACIO' || rowf[6] === 'vacio' || rowf[6] === ' ') ? null : rowf[6].toString(),
          correo1: (rowf[7].toString() === 'VACIO' || rowf[7] === 'vacio' || rowf[7] === ' ') ? null : rowf[7].toString(),
          correo2: (rowf[8].toString() === 'VACIO' || rowf[8] === 'vacio' || rowf[8] === ' ') ? null : rowf[8].toString(),
          provinciaNombre: (rowf[9].toString() === 'VACIO' || rowf[9] === 'vacio' || rowf[9] === ' ') ? null : rowf[9].toString(),
          ESTADO_CONTRIBUYENTE: (rowf[10].toString() === 'VACIO' || rowf[10] === 'vacio' || rowf[10] === ' ') ? null : rowf[10].toString(),
          ACTIVIDAD_ECONOMICA: (rowf[11].toString() === 'VACIO' || rowf[11] === 'vacio' || rowf[11] === ' ') ? null : rowf[11].toString(),
          serv_id: Number(this.filtroCartera.value)
        };
        this.CargaMasivaPost.push(ocD);
      }
      let om: cargaMasiva = {
        entidad: 'persona2', listado: this.CargaMasivaPost
      };
      this.isLoading = true;
      let datosinsertados: number = 0;
      let datosactualizados: number = 0;
      let datosnoinsertados: number = 0;
      this.alerta.AlertaProcesadosBien('!Esperar por lo menos 1min , luego de este tiempo se podra apreciar las otras alertas informativas que saben aparecer cuando este proceso de carga finalice!!').then((result) => {
        if (result) {
          this.api.PostCargaMasiva(om).pipe(tap((res: CargaMasivaResponse) => {
            if (res.exito === 1) {
              for (const row of res.data) {
                if (row['exito'] === 4) {
                  listaMantienen.push(row)
                }
                if (row['exito'] === 3) {
                  listaDNoInsertados = row['data'];
                  datosnoinsertados = row['data'];
                }
                if (row['exito'] === 2) {
                  datosactualizados = row['data'];
                }
                if (row['exito'] === 1) {
                  datosinsertados = row['data'];
                }
              }//fin del for
              const msg1M = 'Se han Mantenido  ' + listaMantienen.length + ' ' + 'datos';
              const msg2M = 'Se han Actualizado ' + datosactualizados + ' ' + 'datos';
              const msg3M = 'Se han Registrado ' + datosinsertados + ' ' + 'datos';
              const msg4M = 'No se han Registrado ' + datosnoinsertados + ' ' + 'datos';
              this.mostrar4Alertas(msg1M, msg2M, msg3M, msg4M);
              if (listaDNoInsertados.length > 0) {
                const wb = XLSX.utils.book_new();
                const wsTelefono = XLSX.utils.json_to_sheet(listaDNoInsertados);
                XLSX.utils.book_append_sheet(wb, wsTelefono, 'DatosInexistentes');
                XLSX.writeFile(wb, 'informeDatosInexistentes.xlsx');
              }
            }
            // aquí tu lógica de éxito
          }),
            catchError(err => {
              // Evita propagar al interceptor si no quieres alerta global
              console.error('PostCargaMasiva error:', err);
              // Si quieres mostrar tu propia alerta, hazlo aquí:
              // this.alerta.ErrorEnLaOperacion();
              return EMPTY; // <- corta el stream sin reventar globalmente
            }),
            finalize(() => this.isLoading = false)
          ).subscribe();
        }// fin del if
      });
    }
    if (this.valorSelecEntidad === '5') {
      for (const rowf of this.data) {
        //const minDate = new Date('1969-12-31').toISOString().split('T')[0];
        let ocD: any = {
          per_identificacion: rowf[0].toString(),
          ges_idasignado: (rowf[1] === '' || rowf[1] === 'VACIO' || rowf[1] === 'vacio' || rowf[1] === ' ') ? this.Usuario.ges_id : Number(rowf[1].toString()),
          serv_id: Number(this.filtroCartera.value),
          pgs_observacion: rowf[2] === '' ? null : rowf[2].toString()
        };

        this.CargaMasivaPost.push(ocD);
      }
      let om: cargaMasiva = {
        entidad: 'asignacion', listado: this.CargaMasivaPost
      };
      this.isLoading = true;
      let datosinsertados: number = 0;
      let datosactualizados: number = 0;
      let datosnoinsertados: number = 0;
      this.alerta.AlertaProcesadosBien('!Esperar por lo menos 1min , luego de este tiempo se podra apreciar las otras alertas informativas que saben aparecer cuando este proceso de carga finalice!!').then((result) => {
        if (result) {
          this.api.PostCargaMasiva(om).pipe(tap((res: CargaMasivaResponse) => {
            if (res.exito === 1) {
              for (const row of res.data) {
                if (row['exito'] === 4) {
                  listaMantienen.push(row)
                }
                if (row['exito'] === 3) {
                  listaDNoInsertados = row['data'];
                  datosnoinsertados = row['data'];
                }
                if (row['exito'] === 2) {
                  datosactualizados = row['data'];
                }
                if (row['exito'] === 1) {
                  datosinsertados = row['data'];
                }
              }//fin del for
              const msg1M = 'Se han Mantenido  ' + listaMantienen.length + ' ' + 'datos';
              const msg2M = 'Se han Actualizado ' + datosactualizados + ' ' + 'datos';
              const msg3M = 'Se han Registrado ' + datosinsertados + ' ' + 'datos';
              const msg4M = 'No se han Registrado ' + datosnoinsertados + ' ' + 'datos';
              this.mostrar4Alertas(msg1M, msg2M, msg3M, msg4M);
              if (listaDNoInsertados.length > 0) {
                const wb = XLSX.utils.book_new();
                const wsTelefono = XLSX.utils.json_to_sheet(listaDNoInsertados);
                XLSX.utils.book_append_sheet(wb, wsTelefono, 'DatosInexistentes');
                XLSX.writeFile(wb, 'informeDatosInexistentes.xlsx');
              }
            }





            // aquí tu lógica de éxito
          }),
            catchError(err => {
              // Evita propagar al interceptor si no quieres alerta global
              console.error('PostCargaMasiva error:', err);
              // Si quieres mostrar tu propia alerta, hazlo aquí:
              // this.alerta.ErrorEnLaOperacion();
              return EMPTY; // <- corta el stream sin reventar globalmente
            }),
            finalize(() => this.isLoading = false)
          ).subscribe();
        }// fin del if
      });
    }
    if (this.valorSelecEntidad === '6') {
      for (const rowf of this.data) {
        //const minDate = new Date('1969-12-31').toISOString().split('T')[0];
        let ocD: any = {
          lead_ruc:(rowf[0].toString()==='0'||rowf[0].toString()==='VACIO')?"0100000000001":rowf[0].toString(),
          lead_nombre_empresa:rowf[1].toString(),
          lead_nombres:rowf[2].toString(),
          lead_telefono:rowf[3].toString(),
          lead_ciudad:rowf[4].toString(),
          lead_provincia:rowf[5].toString(),
          lead_correo:rowf[6].toString(),
          lead_direccion:rowf[7].toString(),
          lead_mensaje:rowf[8].toString(),
          lead_detalle:rowf[9].toString(), 
          lead_status:rowf[10].toString(),
          serv_id: Number(this.filtroCartera.value)
        };
        this.CargaMasivaPost.push(ocD);
      }
      let om: cargaMasiva = {
        entidad: 'lead', listado: this.CargaMasivaPost
      };
      this.isLoading = true;
      let datosinsertados: number = 0;
      let datosactualizados: number = 0;
      let datosnoinsertados: number = 0;
      this.alerta.AlertaProcesadosBien('!Esperar por lo menos 1min , luego de este tiempo se podra apreciar las otras alertas informativas que saben aparecer cuando este proceso de carga finalice!!').then((result) => {
        if (result) {
          this.api.PostCargaMasiva(om).pipe(tap((res: CargaMasivaResponse) => {
            if (res.exito === 1) {
              for (const row of res.data) {
                if (row['exito'] === 4) {
                  listaMantienen.push(row)
                }
                if (row['exito'] === 3) {
                  listaDNoInsertados = row['data'];
                  datosnoinsertados = row['data'];
                }
                if (row['exito'] === 2) {
                  datosactualizados = row['data'];
                }
                if (row['exito'] === 1) {
                  datosinsertados = row['data'];
                }
              }//fin del for
              const msg1M = 'Se han Mantenido  ' + listaMantienen.length + ' ' + 'datos';
              const msg2M = 'Se han Actualizado ' + datosactualizados + ' ' + 'datos';
              const msg3M = 'Se han Registrado ' + datosinsertados + ' ' + 'datos';
              const msg4M = 'No se han Registrado ' + datosnoinsertados + ' ' + 'datos';
              this.mostrar4Alertas(msg1M, msg2M, msg3M, msg4M);
              if (listaDNoInsertados.length > 0) {
                const wb = XLSX.utils.book_new();
                const wsTelefono = XLSX.utils.json_to_sheet(listaDNoInsertados);
                XLSX.utils.book_append_sheet(wb, wsTelefono, 'DatosInexistentes');
                XLSX.writeFile(wb, 'informeDatosInexistentes.xlsx');
              }
            }
          }),
            catchError(err => {
              console.error('PostCargaMasiva error:', err);
              // Si quieres mostrar tu propia alerta, hazlo aquí:
              // this.alerta.ErrorEnLaOperacion();
              return EMPTY; // <- corta el stream sin reventar globalmente
            }),
            finalize(() => this.isLoading = false)
          ).subscribe();
        }// fin del if
      });
    }

  }
}
interface CargaMasivaResponse {
  exito: number;
  mensaje: string;
  data: any[]; // ajusta al shape real
}

